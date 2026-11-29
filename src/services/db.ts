import { farmers as initialFarmers, type Farmer } from "../data"

// Full sync lifecycle from spec §8
export type SyncStatus =
  | "local_draft"
  | "queued"
  | "uploading"
  | "received"
  | "validating"
  | "needs_correction"
  | "under_review"
  | "validated"
  | "canonicalized"
  | "promoted"
  | "synced"
  | "retry"
  | "conflict"
  | "failed"

export interface OutboxItem {
  id: string
  entityType: "farmer" | "farmer_identity" | "farm" | "farm_geometry" | "enterprise" | "sector_response" | "evidence"
  localId: string
  farmerName: string
  operation: "upsert" | "create"
  idempotencyKey: string
  payload: Record<string, any>
  status: SyncStatus
  createdAt: string
  updatedAt: string
  retryCount: number
  error?: string
  serverResponse?: any
  serverAckAt?: string
}

export interface EvidenceRecord {
  id: string
  farmerLocalId: string
  evidenceType: "national_id" | "delivery_slip" | "farm_photo" | "other"
  fileName: string
  mimeType: string
  fileSizeBytes: number
  sha256: string
  dataUrl?: string
  status: "queued" | "synced"
  createdAt: string
}

export interface BootstrapData {
  id: "latest"
  cachedAt: string
  data: Record<string, any>
}

const DB_NAME = "mkulima_collect_v1"
const DB_VERSION = 2

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains("outbox")) {
        const store = db.createObjectStore("outbox", { keyPath: "id" })
        store.createIndex("status", "status", { unique: false })
        store.createIndex("localId", "localId", { unique: false })
      }
      if (!db.objectStoreNames.contains("farmers")) {
        db.createObjectStore("farmers", { keyPath: "id" })
      }
      if (!db.objectStoreNames.contains("evidence")) {
        const store = db.createObjectStore("evidence", { keyPath: "id" })
        store.createIndex("farmerLocalId", "farmerLocalId", { unique: false })
      }
      if (!db.objectStoreNames.contains("bootstrap")) {
        db.createObjectStore("bootstrap", { keyPath: "id" })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function saveBootstrap(data: Record<string, any>): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("bootstrap", "readwrite")
    const store = tx.objectStore("bootstrap")
    const req = store.put({ id: "latest", cachedAt: new Date().toISOString(), data })
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

export async function loadBootstrap(): Promise<BootstrapData | null> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction("bootstrap", "readonly")
      const store = tx.objectStore("bootstrap")
      const req = store.get("latest")
      req.onsuccess = () => resolve((req.result as BootstrapData) ?? null)
      req.onerror = () => reject(req.error)
    })
  } catch {
    return null
  }
}

export async function getOutboxItems(): Promise<OutboxItem[]> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction("outbox", "readonly")
      const store = tx.objectStore("outbox")
      const req = store.getAll()
      req.onsuccess = () => resolve(req.result || [])
      req.onerror = () => reject(req.error)
    })
  } catch (e) {
    console.warn("Falling back to memory for outbox", e)
    return []
  }
}

export async function saveToOutbox(item: OutboxItem): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("outbox", "readwrite")
    const store = tx.objectStore("outbox")
    const req = store.put(item)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

export async function updateOutboxItem(
  id: string,
  updates: Partial<OutboxItem>
): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("outbox", "readwrite")
    const store = tx.objectStore("outbox")
    const getReq = store.get(id)
    getReq.onsuccess = () => {
      const item = getReq.result
      if (item) {
        const updated = { ...item, ...updates, updatedAt: new Date().toISOString() }
        store.put(updated)
      }
      resolve()
    }
    getReq.onerror = () => reject(getReq.error)
  })
}

export async function deleteOutboxItem(id: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("outbox", "readwrite")
    const store = tx.objectStore("outbox")
    const req = store.delete(id)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

export async function getAllFarmers(): Promise<Farmer[]> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction("farmers", "readonly")
      const store = tx.objectStore("farmers")
      const req = store.getAll()
      req.onsuccess = () => resolve(req.result || [])
      req.onerror = () => reject(req.error)
    })
  } catch {
    return []
  }
}

export async function saveFarmer(farmer: Farmer): Promise<void> {
  const db = await openDB()
  const idx = initialFarmers.findIndex(f => f.id === farmer.id)
  if (idx >= 0) {
    initialFarmers[idx] = farmer
  } else {
    initialFarmers.unshift(farmer)
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction("farmers", "readwrite")
    const store = tx.objectStore("farmers")
    const req = store.put(farmer)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

export async function getFarmerById(id: string): Promise<Farmer | undefined> {
  const all = await getAllFarmers()
  return all.find(f => f.id === id)
}

export async function saveEvidence(record: EvidenceRecord): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("evidence", "readwrite")
    const store = tx.objectStore("evidence")
    const req = store.put(record)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

export async function getEvidenceForFarmer(farmerLocalId: string): Promise<EvidenceRecord[]> {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction("evidence", "readonly")
      const store = tx.objectStore("evidence")
      const idx = store.index("farmerLocalId")
      const req = idx.getAll(farmerLocalId)
      req.onsuccess = () => resolve(req.result || [])
      req.onerror = () => reject(req.error)
    })
  } catch {
    return []
  }
}
