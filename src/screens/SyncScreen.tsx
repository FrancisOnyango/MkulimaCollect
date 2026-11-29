import { useState, useEffect } from "react"
import ScreenHeader from "../components/ScreenHeader"
import StatusChip from "../components/StatusChip"
import { getOutboxItems, updateOutboxItem, type OutboxItem, type SyncStatus } from "../services/db"
import { pushSyncBatch, type SyncOperation } from "../services/api"
import { translations, type Language } from "../i18n"

interface SyncScreenProps {
  onBack: () => void
  isOffline: boolean
  onToggleOffline: () => void
  language?: Language
  sunlightMode?: boolean
}

type StatusMeta = {
  label: string
  color: string
  bg: string
  dot: string
  border: string
}

const STATUS_META: Record<SyncStatus, StatusMeta> = {
  local_draft:    { label: "Draft",          color: "text-zinc-600",    bg: "bg-zinc-50",      dot: "bg-zinc-400",    border: "border-zinc-200" },
  queued:         { label: "Queued",          color: "text-zinc-700",    bg: "bg-zinc-50",      dot: "bg-zinc-500",    border: "border-zinc-200" },
  uploading:      { label: "Uploading…",      color: "text-blue-700",    bg: "bg-blue-50",      dot: "bg-blue-500",    border: "border-blue-200" },
  received:       { label: "Received",        color: "text-indigo-700",  bg: "bg-indigo-50",    dot: "bg-indigo-500",  border: "border-indigo-200" },
  validating:     { label: "Validating",      color: "text-purple-700",  bg: "bg-purple-50",    dot: "bg-purple-500",  border: "border-purple-200" },
  needs_correction: { label: "Needs Fix",    color: "text-rose-700",    bg: "bg-rose-50",      dot: "bg-rose-500",    border: "border-rose-200" },
  under_review:   { label: "Under Review",    color: "text-amber-700",   bg: "bg-amber-50",     dot: "bg-amber-500",   border: "border-amber-200" },
  validated:      { label: "Validated",       color: "text-teal-700",    bg: "bg-teal-50",      dot: "bg-teal-500",    border: "border-teal-200" },
  canonicalized:  { label: "Canonicalized",   color: "text-emerald-700", bg: "bg-emerald-50",   dot: "bg-emerald-500", border: "border-emerald-200" },
  promoted:       { label: "Promoted",        color: "text-emerald-800", bg: "bg-emerald-100",  dot: "bg-emerald-600", border: "border-emerald-300" },
  synced:         { label: "Acknowledged",    color: "text-emerald-700", bg: "bg-emerald-50",   dot: "bg-emerald-500", border: "border-emerald-200" },
  retry:          { label: "Retry",           color: "text-amber-700",   bg: "bg-amber-50",     dot: "bg-amber-500",   border: "border-amber-200" },
  conflict:       { label: "Conflict",        color: "text-orange-700",  bg: "bg-orange-50",    dot: "bg-orange-500",  border: "border-orange-200" },
  failed:         { label: "Failed",          color: "text-rose-800",    bg: "bg-rose-50",      dot: "bg-rose-600",    border: "border-rose-200" },
}

const ENTITY_LABEL: Record<string, string> = {
  farmer: "Farmer record",
  farmer_identity: "Identity",
  farm: "Farm holding",
  farm_geometry: "GPS polygon",
  enterprise: "Enterprise",
  sector_response: "Sector data",
  evidence: "Evidence file",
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

  const acknowledged = items.filter(i =>
    ["synced", "received", "validating", "validated", "canonicalized", "promoted"].includes(i.status)
  ).length
  const queued = items.filter(i => ["queued", "local_draft"].includes(i.status)).length
  const underReview = items.filter(i => i.status === "under_review").length
  const needsCorrection = items.filter(i => i.status === "needs_correction").length
  const pendingCount = items.filter(i => ["queued", "retry", "local_draft"].includes(i.status)).length

  const handleSyncAll = async () => {
    if (isOffline || syncing || pendingCount === 0) return
    setSyncing(true)
    setSyncSuccess(false)
    setErrorMessage(null)

    const targetItems = items.filter(i => ["queued", "retry", "local_draft"].includes(i.status))
    setItems(prev =>
      prev.map(row => (["queued", "retry", "local_draft"].includes(row.status) ? { ...row, status: "uploading" as SyncStatus } : row))
    )

    const operations: SyncOperation[] = targetItems.map(item => ({
      local_id: item.localId,
      operation_id: `op-${item.id}`,
      entity_type: item.entityType === "evidence" ? "sector_response" : (item.entityType as any),
      operation: item.operation,
      idempotency_key: item.idempotencyKey,
      payload: item.payload,
    }))

    try {
      const result = await pushSyncBatch(operations)
      for (const item of targetItems) {
        const serverResult = result.results.find(r => r.operation_id === `op-${item.id}`)
        const isRejected = serverResult?.status === "rejected" || serverResult?.status === "error"
        const nextStatus: SyncStatus = isRejected ? "needs_correction" : "received"
        await updateOutboxItem(item.id, {
          status: nextStatus,
          serverAckAt: new Date().toISOString(),
          serverResponse: serverResult,
          ...(isRejected ? { error: (serverResult as any)?.detail || "Rejected by server" } : {}),
        })
      }
      setItems(prev =>
        prev.map(row => {
          if (row.status !== "uploading") return row
          const serverResult = result.results.find(r => r.operation_id === `op-${row.id}`)
          const isRejected = serverResult?.status === "rejected" || serverResult?.status === "error"
          return { ...row, status: (isRejected ? "needs_correction" : "received") as SyncStatus }
        })
      )
      setSyncSuccess(true)
    } catch (err: any) {
      console.warn("Live sync error", err)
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
        prev.map(row => (row.status === "uploading" ? { ...row, status: "retry" as SyncStatus, error: errMsg } : row))
      )
    } finally {
      setSyncing(false)
    }
  }

  const statCard = (label: string, value: number, colorClass: string, dotClass: string) => (
    <div className={`flex-1 rounded-[20px] p-3.5 border ${sunlightMode ? "bg-white border-2 border-black" : "bg-white border-zinc-200/80 shadow-sm"}`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className={`w-2 h-2 rounded-full ${dotClass}`} />
        <p className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">{label}</p>
      </div>
      <p className={`text-2xl font-bold ${colorClass}`}>{value}</p>
    </div>
  )

  return (
    <div className={`flex-1 flex flex-col overflow-hidden min-h-0 ${sunlightMode ? "bg-white" : "bg-surface"}`}>
      <ScreenHeader
        title={t.syncCenterTitle}
        subtitle={isOffline ? t.forceOfflineNotice : "staging-api.mkulimascore.com"}
        onBack={onBack}
        trailing={<StatusChip isOffline={isOffline} onClick={onToggleOffline} />}
      />

      <div className="px-5 flex flex-col gap-3.5 overflow-y-auto scroll-hidden pb-28 flex-1 min-h-0">
        {/* 4-Metric Summary */}
        <section className="flex gap-2">
          {statCard("Acknowledged", acknowledged, "text-emerald-700", "bg-emerald-500")}
          {statCard("Queued", queued, "text-zinc-800", "bg-zinc-400")}
        </section>
        <section className="flex gap-2">
          {statCard("Under Review", underReview, "text-amber-700", "bg-amber-500")}
          {statCard("Needs Correction", needsCorrection, "text-rose-700", "bg-rose-500")}
        </section>

        {/* Connection Status Banner */}
        <section
          className={`rounded-[22px] p-4 border transition-all ${
            sunlightMode
              ? "bg-white border-2 border-black"
              : isOffline
              ? "bg-amber-50/80 border-amber-200/80"
              : "bg-white border-zinc-200/80 shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                sunlightMode ? "bg-black text-white" : isOffline ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
              }`}>
                {isOffline ? (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="1" y1="1" x2="23" y2="23"/>
                    <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
                    <path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/>
                    <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>
                  </svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/>
                    <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>
                  </svg>
                )}
              </div>
              <div>
                <p className={`text-xs font-bold ${sunlightMode ? "text-black" : isOffline ? "text-amber-900" : "text-zinc-900"}`}>
                  {isOffline ? t.offlineActive : t.onlineActive}
                </p>
                <p className={`text-[11px] mt-0.5 ${sunlightMode ? "text-zinc-700" : "text-zinc-500"}`}>
                  {isOffline ? t.forceOfflineNotice : "staging-api.mkulimascore.com"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleOffline}
              className={`text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${
                sunlightMode ? "bg-black text-white" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
              }`}
            >
              {isOffline ? (language === "sw" ? "Mtandaoni" : "Go Online") : (language === "sw" ? "Nje ya Mtandao" : "Go Offline")}
            </button>
          </div>
        </section>

        {/* Sync Now CTA */}
        <button
          type="button"
          onClick={handleSyncAll}
          disabled={isOffline || syncing || pendingCount === 0}
          className={`w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-wider disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2 ${
            sunlightMode ? "bg-black text-white border-2 border-black" : "bg-zinc-900 text-white hover:bg-black"
          }`}
        >
          {syncing ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
              <span>{t.syncing}</span>
            </>
          ) : isOffline ? (
            <span>{language === "sw" ? "Unganisha Mtandao" : "Connect to Sync"}</span>
          ) : pendingCount === 0 ? (
            <span>✓ {t.allSyncedNotice}</span>
          ) : (
            <span>{t.syncNow} ({pendingCount} pending)</span>
          )}
        </button>

        {syncSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-emerald-800 text-xs font-bold">
            <span>✓</span>
            <span>{t.allSyncedNotice}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-2 text-rose-800 text-xs font-bold">
            <div className="flex items-center gap-2">
              <span>⚠</span>
              <span>{errorMessage}</span>
            </div>
            <button type="button" onClick={() => setErrorMessage(null)} className="text-[10px] uppercase font-bold text-rose-600">Dismiss</button>
          </div>
        )}

        {/* Outbox Items */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className={`text-xs font-bold uppercase tracking-[0.16em] ${sunlightMode ? "text-zinc-800" : "text-zinc-400"}`}>
              {language === "sw" ? "Maombi ya Hivi Karibuni" : "Submissions"}
            </h3>
            <span className={`text-[11px] font-semibold ${sunlightMode ? "text-zinc-700" : "text-zinc-500"}`}>
              {items.length} {language === "sw" ? "rekodi" : "records"}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-14 flex flex-col items-center gap-2.5">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                sunlightMode ? "bg-black text-white" : "bg-emerald-50 text-emerald-600 border border-emerald-200/60"
              }`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <p className="text-xs font-bold text-zinc-800">{t.allSyncedNotice}</p>
              <p className="text-[11px] text-zinc-500 max-w-[220px] leading-relaxed text-center">
                {language === "sw" ? "Rekodi zote zimetumwa kwa seva." : "All records sent to server."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {items.map(item => {
                const meta = STATUS_META[item.status] ?? STATUS_META.queued
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`rounded-[20px] p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-shadow hover:shadow-md ${
                      sunlightMode ? "bg-white border-2 border-black" : "bg-white border border-zinc-200/80 shadow-sm"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-xs font-bold text-zinc-900 truncate">
                          {ENTITY_LABEL[item.entityType] ?? item.entityType}
                        </p>
                        {item.farmerName && (
                          <span className="text-[9px] font-semibold text-zinc-500 truncate max-w-[80px]">
                            · {item.farmerName}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-zinc-400 font-mono">{item.idempotencyKey.slice(0, 14)}…</p>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border ${meta.bg} ${meta.color} ${meta.border} ${
                        item.status === "uploading" ? "animate-pulse" : ""
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-400">
                        <polyline points="9 18 15 12 9 6"/>
                      </svg>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Inspection Modal */}
      {selectedItem && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-[32px] p-6 w-full max-w-sm max-h-[75vh] flex flex-col shadow-2xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-3">
              <div>
                <h4 className="text-sm font-bold text-zinc-900">{language === "sw" ? "Maelezo" : "Record Detail"}</h4>
                <p className="text-[10px] text-zinc-500 font-mono">{selectedItem.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-700 font-bold"
              >✕</button>
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 text-xs">
              {[
                ["Farmer", selectedItem.farmerName],
                ["Entity", ENTITY_LABEL[selectedItem.entityType] ?? selectedItem.entityType],
                ["Operation", selectedItem.operation],
                ["Idempotency Key", selectedItem.idempotencyKey],
                ["Retry Count", String(selectedItem.retryCount || 0)],
                ["Created", selectedItem.createdAt.slice(0, 19).replace("T", " ")],
                selectedItem.serverAckAt ? ["Server Ack", selectedItem.serverAckAt.slice(0, 19).replace("T", " ")] : null,
              ].filter((x): x is [string, string] => x !== null).map(([label, value]) => (
                <div key={label} className="flex justify-between py-1.5 border-b border-zinc-50 last:border-0">
                  <span className="text-zinc-500">{label}</span>
                  <span className="font-semibold text-zinc-800 text-right max-w-[180px] break-all">{value}</span>
                </div>
              ))}

              <div className="mt-1">
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full border ${
                  STATUS_META[selectedItem.status]?.bg
                } ${STATUS_META[selectedItem.status]?.color} ${STATUS_META[selectedItem.status]?.border}`}>
                  <span className={`w-2 h-2 rounded-full ${STATUS_META[selectedItem.status]?.dot}`} />
                  {STATUS_META[selectedItem.status]?.label}
                </span>
              </div>

              {selectedItem.error && (
                <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-[10px]">
                  {selectedItem.error}
                </div>
              )}

              <div>
                <p className="text-[10px] font-bold uppercase text-zinc-400 mb-1">Payload</p>
                <pre className="p-2.5 bg-zinc-900 text-emerald-400 font-mono text-[9px] rounded-xl overflow-x-auto max-h-32">
                  {JSON.stringify(selectedItem.payload, null, 2)}
                </pre>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="mt-4 w-full py-3 bg-zinc-900 text-white font-bold text-xs uppercase tracking-wider rounded-full"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
