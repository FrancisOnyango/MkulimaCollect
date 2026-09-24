// Minimal service worker for offline caching and background sync fallback
// Uses Cache API for static assets and a simple fetch handler.
const CACHE_NAME = 'mkulimacollect-v1';
const ASSETS_TO_CACHE = ['/index.html', '/src/main.tsx', '/src/index.css'];

const sw = self as any;

sw.addEventListener('install', (event: any) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).catch(() => {}),
  );
});

sw.addEventListener('activate', (event: any) => {
  event.waitUntil(sw.clients.claim());
});

sw.addEventListener('fetch', (event: any) => {
  const req = event.request;
  // Prefer network, fallback to cache for GET
  if (req.method !== 'GET') return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        // Update cache in background
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('/index.html'))),
  );
});

// Background sync registration is done in the app when online state is regained.
sw.addEventListener('sync', (event: any) => {
  if (event.tag === 'sync-outbox') {
    event.waitUntil(
      sw.clients
        .matchAll()
        .then((clients: any[]) => clients.forEach((c: any) => c.postMessage({ type: 'SYNC_NOW' }))),
    );
  }
});
