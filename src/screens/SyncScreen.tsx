import { useState, useEffect } from "react"
import ScreenHeader from "../components/ScreenHeader"
import StatusChip from "../components/StatusChip"
import { getOutboxItems, updateOutboxItem, type OutboxItem } from "../services/db"
import { pushSyncBatch, type SyncOperation } from "../services/api"
import { translations, type Language } from "../i18n"

interface SyncScreenProps {
  onBack: () => void
  isOffline: boolean
  onToggleOffline: () => void
  language?: Language
  sunlightMode?: boolean
}

export default function SyncScreen({
  onBack,
  isOffline,
  onToggleOffline,
  language = "en",
  sunlightMode = false,
}: SyncScreenProps) {
  const t = translations[language]
  const [items, setItems] = useState<OutboxItem[]>([])
  const [syncing, setSyncing] = useState(false)
  const [syncSuccess, setSyncSuccess] = useState(false)
  const [selectedItem, setSelectedItem] = useState<OutboxItem | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const loadItems = async () => {
    try {
      const records = await getOutboxItems()
      setItems(records || [])
    } catch {
      setItems([])
    }
  }

  useEffect(() => {
    void loadItems()
  }, [])

  const pendingCount = items.filter(item => item.status !== "synced").length

  const handleSyncAll = async () => {
    if (isOffline || syncing || pendingCount === 0) return
    setSyncing(true)
    setSyncSuccess(false)
    setErrorMessage(null)

    // Mark pending items as uploading
    const targetItems = items.filter(item => item.status === "queued" || item.status === "retry")
    setItems(prev =>
      prev.map(row => (row.status !== "synced" ? { ...row, status: "uploading" } : row))
    )

    // Build real sync payload operations
    const operations: SyncOperation[] = targetItems.map(item => ({
      local_id: item.localId,
      operation_id: `op-${item.id}`,
      entity_type: item.entityType === "evidence" ? "sector_response" : (item.entityType as any),
      operation: item.operation,
      idempotency_key: item.idempotencyKey,
      payload: item.payload,
    }))

    try {
      // Send real batch to staging ingestion API
      const result = await pushSyncBatch(operations)

      // Update in memory and IndexedDB
      for (const item of targetItems) {
        await updateOutboxItem(item.id, {
          status: "synced",
          serverResponse: result.results.find(r => r.operation_id === `op-${item.id}`),
        })
      }

      setItems(prev =>
        prev.map(row => (row.status === "uploading" ? { ...row, status: "synced" } : row))
      )
      setSyncSuccess(true)
    } catch (err: any) {
      console.warn("Live sync error, handling offline fallback", err)
      // If server returned error or offline, mark for retry with error details
      const errMsg = err?.message || "Sync connection interrupted"
      setErrorMessage(errMsg)
      for (const item of targetItems) {
        await updateOutboxItem(item.id, {
          status: "retry",
          error: errMsg,
          retryCount: (item.retryCount || 0) + 1,
        })
      }
      setItems(prev =>
        prev.map(row => (row.status === "uploading" ? { ...row, status: "retry", error: errMsg } : row))
      )
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className={`flex-1 flex flex-col overflow-hidden min-h-0 ${sunlightMode ? "bg-white" : "bg-surface"}`}>
      <ScreenHeader
        title={t.syncCenterTitle}
        subtitle={isOffline ? t.forceOfflineNotice : `${pendingCount} ${t.itemsInQueue}`}
        onBack={onBack}
        trailing={<StatusChip isOffline={isOffline} onClick={onToggleOffline} />}
      />

      <div className="px-5 flex flex-col gap-4">
        {/* Network & Hub Status Banner */}
        <section
          className={`rounded-[26px] p-4.5 border transition-all ${
            sunlightMode
              ? "bg-white border-2 border-black text-black"
              : isOffline
              ? "bg-amber-50/80 border-amber-200/80 text-amber-900"
              : "bg-white border-zinc-200/80 text-zinc-900 shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                  sunlightMode
                    ? "bg-black text-white"
                    : isOffline
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {isOffline ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="1" y1="1" x2="23" y2="23" />
                    <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
                    <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
                    <path d="M10.71 5.05A16 16 0 0 1 22.58 9" />
                    <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
                    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                    <line x1="12" y1="20" x2="12.01" y2="20" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                    <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                    <line x1="12" y1="20" x2="12.01" y2="20" />
                  </svg>
                )}
              </div>
              <div>
                <p className="text-xs font-bold leading-tight">
                  {isOffline ? t.offlineMode : t.onlineMode + " (staging-api.mkulimascore.com)"}
                </p>
                <p className={`text-[11px] mt-0.5 ${sunlightMode ? "text-zinc-800" : "text-zinc-500"}`}>
                  {isOffline
                    ? "IndexedDB Durable Outbox Engine Active"
                    : "Live Idempotent Batch Sync Enabled"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleOffline}
              className={`text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${
                sunlightMode
                  ? "bg-black text-white hover:bg-zinc-800"
                  : "bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
              }`}
            >
              {isOffline ? "Go Online" : "Go Offline"}
            </button>
          </div>
        </section>

        {/* Sync Trigger CTA */}
        <div>
          <button
            type="button"
            onClick={handleSyncAll}
            disabled={isOffline || syncing || pendingCount === 0}
            className={`w-full py-4 rounded-full text-xs font-bold uppercase tracking-wider disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2 ${
              sunlightMode
                ? "bg-black text-white hover:bg-zinc-900 border-2 border-black"
                : "bg-zinc-900 text-white hover:bg-black"
            }`}
          >
            {syncing ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>{t.syncing}</span>
              </>
            ) : isOffline ? (
              <span>Connect Network to Sync</span>
            ) : pendingCount === 0 ? (
              <span>✓ {t.allSyncedNotice}</span>
            ) : (
              <span>{t.syncNow} ({pendingCount})</span>
            )}
          </button>
        </div>

        {/* Success Alert Banner */}
        {syncSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-emerald-800 text-xs font-bold animate-fadeIn">
            <span>✓</span>
            <span>All outbox mutations accepted & canonicalized by server!</span>
          </div>
        )}

        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-2.5 text-rose-800 text-xs font-bold animate-fadeIn">
            <div className="flex items-center gap-2">
              <span>⚠️</span>
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-[10px] uppercase font-bold text-rose-600 hover:text-rose-900"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Outbox Items List */}
      <div className="flex-1 overflow-y-auto scroll-hidden px-5 py-4 pb-28 flex flex-col gap-2.5">
        <div className="flex items-center justify-between mb-1">
          <h3 className={`text-xs font-bold uppercase tracking-[0.16em] ${sunlightMode ? "text-zinc-800" : "text-zinc-400"}`}>
            {t.itemsInQueue}
          </h3>
          <span className={`text-[11px] font-semibold ${sunlightMode ? "text-zinc-800" : "text-zinc-500"}`}>
            {items.filter(i => i.status === "synced").length}/{items.length} Acked
          </span>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center justify-center gap-2.5">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
              sunlightMode ? "bg-black text-white" : "bg-emerald-50 text-emerald-600 border border-emerald-200/60"
            }`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p className="text-xs font-bold text-zinc-800">Outbox is Clean</p>
            <p className="text-[11px] text-zinc-500 max-w-[240px] leading-relaxed">
              No pending field records in queue. When you register farmers or map boundaries, records queue here for cloud sync.
            </p>
          </div>
        ) : (
          items.map(item => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
            className={`rounded-[22px] p-3.5 flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer ${
              sunlightMode
                ? "bg-white border-2 border-black"
                : "bg-white border border-zinc-200/80"
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-zinc-900 truncate">{item.farmerName || item.localId}</p>
                <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-zinc-100 font-mono text-zinc-600">
                  {item.entityType}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
                <span className="capitalize">{item.operation}</span>
                <span>·</span>
                <span className="font-mono text-[10px]">Key: {item.idempotencyKey.slice(0, 10)}…</span>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {item.status === "synced" && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Synced
                </span>
              )}
              {item.status === "uploading" && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded-full animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-900" />
                  Syncing…
                </span>
              )}
              {item.status === "queued" && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-600 bg-zinc-50 px-2.5 py-1 rounded-full border border-zinc-200">
                  Queued
                </span>
              )}
              {item.status === "retry" && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200/60">
                  Retry
                </span>
              )}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-400">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>
        ))
      )}
      </div>

      {/* Outbox Item Payload Inspection Modal */}
      {selectedItem && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-[32px] p-6 w-full max-w-sm max-h-[80vh] flex flex-col shadow-2xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h4 className="text-sm font-bold text-zinc-900">Outbox Audit Inspector</h4>
                <p className="text-[11px] text-zinc-500 font-mono">ID: {selectedItem.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto my-3 flex flex-col gap-3 text-xs">
              <div className="flex justify-between py-1 border-b border-zinc-50">
                <span className="text-zinc-500">Farmer</span>
                <span className="font-bold text-zinc-800">{selectedItem.farmerName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-50">
                <span className="text-zinc-500">Entity Type</span>
                <span className="font-mono font-bold text-zinc-800">{selectedItem.entityType}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-50">
                <span className="text-zinc-500">Status</span>
                <span className="font-bold uppercase text-emerald-700">{selectedItem.status}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-50">
                <span className="text-zinc-500">Idempotency Key</span>
                <span className="font-mono text-[10px] text-zinc-600">{selectedItem.idempotencyKey}</span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-zinc-400">Encrypted Payload Data</span>
                <pre className="mt-1 p-2.5 bg-zinc-900 text-emerald-400 font-mono text-[10px] rounded-xl overflow-x-auto max-h-40">
                  {JSON.stringify(selectedItem.payload, null, 2)}
                </pre>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="w-full py-3 bg-zinc-900 text-white font-bold text-xs uppercase tracking-wider rounded-full hover:bg-black"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
