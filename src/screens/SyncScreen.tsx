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

type StatusMeta = { label: string; color: string; bg: string; dot: string; border: string }

const STATUS_META: Record<SyncStatus, StatusMeta> = {
  local_draft:      { label: "Draft",        color: "text-zinc-400",    bg: "bg-zinc-900",     dot: "bg-zinc-500",    border: "border-zinc-700" },
  queued:           { label: "Queued",        color: "text-zinc-300",    bg: "bg-zinc-900",     dot: "bg-zinc-400",    border: "border-zinc-700" },
  uploading:        { label: "Uploading…",    color: "text-blue-300",    bg: "bg-blue-950",     dot: "bg-blue-400",    border: "border-blue-800" },
  received:         { label: "Received",      color: "text-indigo-300",  bg: "bg-indigo-950",   dot: "bg-indigo-400",  border: "border-indigo-800" },
  validating:       { label: "Validating",    color: "text-purple-300",  bg: "bg-purple-950",   dot: "bg-purple-400",  border: "border-purple-800" },
  needs_correction: { label: "Needs Fix",     color: "text-rose-300",    bg: "bg-rose-950",     dot: "bg-rose-500",    border: "border-rose-800" },
  under_review:     { label: "Under Review",  color: "text-amber-300",   bg: "bg-amber-950",    dot: "bg-amber-500",   border: "border-amber-800" },
  validated:        { label: "Validated",     color: "text-teal-300",    bg: "bg-teal-950",     dot: "bg-teal-400",    border: "border-teal-800" },
  canonicalized:    { label: "Canonicalized", color: "text-emerald-300", bg: "bg-emerald-950",  dot: "bg-emerald-400", border: "border-emerald-800" },
  promoted:         { label: "Promoted",      color: "text-emerald-200", bg: "bg-emerald-900",  dot: "bg-emerald-500", border: "border-emerald-700" },
  synced:           { label: "Synced",        color: "text-emerald-300", bg: "bg-emerald-950",  dot: "bg-emerald-400", border: "border-emerald-800" },
  retry:            { label: "Retry",         color: "text-amber-300",   bg: "bg-amber-950",    dot: "bg-amber-500",   border: "border-amber-800" },
  conflict:         { label: "Conflict",      color: "text-orange-300",  bg: "bg-orange-950",   dot: "bg-orange-500",  border: "border-orange-800" },
  failed:           { label: "Failed",        color: "text-rose-300",    bg: "bg-rose-950",     dot: "bg-rose-500",    border: "border-rose-800" },
}

const ENTITY_LABEL: Record<string, string> = {
  farmer: "Farmer record", farmer_identity: "Identity", farm: "Farm",
  farm_geometry: "GPS polygon", enterprise: "Enterprise",
  sector_response: "Sector data", evidence: "Evidence",
}

export default function SyncScreen({
  onBack, isOffline, onToggleOffline, language = "en", sunlightMode = false,
}: SyncScreenProps) {
  const t = translations[language]
  const [items, setItems] = useState<OutboxItem[]>([])
  const [syncing, setSyncing] = useState(false)
  const [syncSuccess, setSyncSuccess] = useState(false)
  const [selectedItem, setSelectedItem] = useState<OutboxItem | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const loadItems = async () => {
    try { setItems(await getOutboxItems() || []) } catch { setItems([]) }
  }

  useEffect(() => { void loadItems() }, [])

  const acknowledged = items.filter(i => ["synced","received","validating","validated","canonicalized","promoted"].includes(i.status)).length
  const queued = items.filter(i => ["queued","local_draft"].includes(i.status)).length
  const underReview = items.filter(i => i.status === "under_review").length
  const needsCorrection = items.filter(i => i.status === "needs_correction").length
  const pendingCount = items.filter(i => ["queued","retry","local_draft"].includes(i.status)).length

  const handleSyncAll = async () => {
    if (isOffline || syncing || pendingCount === 0) return
    setSyncing(true); setSyncSuccess(false); setErrorMessage(null)
    const targetItems = items.filter(i => ["queued","retry","local_draft"].includes(i.status))
    setItems(prev => prev.map(r => ["queued","retry","local_draft"].includes(r.status) ? { ...r, status: "uploading" as SyncStatus } : r))
    const operations: SyncOperation[] = targetItems.map(item => ({
      local_id: item.localId, operation_id: `op-${item.id}`,
      entity_type: item.entityType === "evidence" ? "sector_response" : (item.entityType as any),
      operation: item.operation, idempotency_key: item.idempotencyKey, payload: item.payload,
    }))
    try {
      const result = await pushSyncBatch(operations)
      for (const item of targetItems) {
        const sr = result.results.find(r => r.operation_id === `op-${item.id}`)
        const rejected = sr?.status === "rejected" || sr?.status === "error"
        await updateOutboxItem(item.id, {
          status: rejected ? "needs_correction" : "received",
          serverAckAt: new Date().toISOString(), serverResponse: sr,
          ...(rejected ? { error: (sr as any)?.detail || "Rejected" } : {}),
        })
      }
      setItems(prev => prev.map(r => {
        if (r.status !== "uploading") return r
        const sr = result.results.find(res => res.operation_id === `op-${r.id}`)
        return { ...r, status: (sr?.status === "rejected" || sr?.status === "error" ? "needs_correction" : "received") as SyncStatus }
      }))
      setSyncSuccess(true)
    } catch (err: any) {
      const msg = err?.message || "Sync connection interrupted"
      setErrorMessage(msg)
      for (const item of targetItems) {
        await updateOutboxItem(item.id, { status: "retry", error: msg, retryCount: (item.retryCount || 0) + 1 })
      }
      setItems(prev => prev.map(r => r.status === "uploading" ? { ...r, status: "retry" as SyncStatus, error: msg } : r))
    } finally { setSyncing(false) }
  }

  const statCardStyle = sunlightMode
    ? { background: "#fff", border: "2px solid #000" }
    : { background: "#111420", border: "1px solid rgba(255,255,255,0.08)" }

  const StatCard = ({ label, value, dotClass, valueClass }: { label: string; value: number; dotClass: string; valueClass: string }) => (
    <div className="flex-1 rounded-[20px] p-3.5" style={statCardStyle}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className={`w-2 h-2 rounded-full ${dotClass}`} />
        <p className={`text-[9px] font-bold uppercase tracking-wider ${sunlightMode ? "text-zinc-500" : "text-white/35"}`}>{label}</p>
      </div>
      <p className={`text-2xl font-bold ${sunlightMode ? valueClass.replace(/text-\w+-[0-9]+/, "text-black") : valueClass}`}>{value}</p>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col overflow-hidden min-h-0 travel-glow">
      <ScreenHeader
        title={t.syncCenterTitle}
        subtitle={isOffline ? t.forceOfflineNotice : "staging-api.mkulimascore.com"}
        onBack={onBack}
        sunlightMode={sunlightMode}
        trailing={<StatusChip isOffline={isOffline} onClick={onToggleOffline} />}
      />

      <div className="px-5 flex flex-col gap-3.5 overflow-y-auto scroll-hidden pb-28 flex-1 min-h-0">
        {/* Stats grid */}
        <section className="flex gap-2">
          <StatCard label={language === "sw" ? "Imethibitishwa" : "Acknowledged"} value={acknowledged} dotClass="bg-emerald-500" valueClass="text-emerald-400" />
          <StatCard label={language === "sw" ? "Imewekwa Foleni" : "Queued"} value={queued} dotClass="bg-zinc-400" valueClass="text-white" />
        </section>
        <section className="flex gap-2">
          <StatCard label={language === "sw" ? "Inapitiwa" : "Under Review"} value={underReview} dotClass="bg-amber-500" valueClass="text-amber-400" />
          <StatCard label={language === "sw" ? "Inahitaji Marekebisho" : "Needs Correction"} value={needsCorrection} dotClass="bg-rose-500" valueClass="text-rose-400" />
        </section>

        {/* Connection status */}
        <section className="rounded-[22px] p-4" style={statCardStyle}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={isOffline
                  ? { background: "rgba(245,158,11,0.15)", color: "#FCD34D" }
                  : { background: "rgba(16,185,129,0.15)", color: "#34D399" }
                }
              >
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
                <p className={`text-xs font-bold ${sunlightMode ? "text-black" : "text-white"}`}>
                  {isOffline ? t.offlineActive : t.onlineActive}
                </p>
                <p className={`text-[11px] mt-0.5 ${sunlightMode ? "text-zinc-500" : "text-white/40"}`}>
                  {isOffline ? t.forceOfflineNotice : "staging-api.mkulimascore.com"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleOffline}
              className={`text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${sunlightMode ? "bg-black text-white" : "text-white/70 hover:text-white"}`}
              style={sunlightMode ? undefined : { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.10)" }}
            >
              {isOffline ? (language === "sw" ? "Mtandaoni" : "Go Online") : (language === "sw" ? "Nje ya Mtandao" : "Go Offline")}
            </button>
          </div>
        </section>

        {/* Sync CTA */}
        <button
          type="button"
          onClick={handleSyncAll}
          disabled={isOffline || syncing || pendingCount === 0}
          className="w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-wider disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-white"
          style={{
            background: sunlightMode ? "#000" : "linear-gradient(135deg, #10B981, #059669)",
            boxShadow: sunlightMode ? "none" : "0 8px 32px rgba(16,185,129,0.3)",
          }}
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
            <span>{t.syncNow} ({pendingCount})</span>
          )}
        </button>

        {syncSuccess && (
          <div className="p-3 rounded-2xl flex items-center gap-2 text-xs font-bold"
            style={{ background: "rgba(16,185,129,0.10)", border: "1px solid rgba(16,185,129,0.20)", color: "#34D399" }}>
            <span>✓</span><span>{t.allSyncedNotice}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-2xl flex items-center justify-between gap-2 text-xs font-bold"
            style={{ background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.20)", color: "#F87171" }}>
            <div className="flex items-center gap-2"><span>⚠</span><span>{errorMessage}</span></div>
            <button type="button" onClick={() => setErrorMessage(null)} className="text-[10px] uppercase font-bold opacity-70 hover:opacity-100">✕</button>
          </div>
        )}

        {/* Queue list */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className={`text-[10px] font-bold uppercase tracking-[0.16em] ${sunlightMode ? "text-zinc-600" : "text-white/35"}`}>
              {language === "sw" ? "Maombi ya Hivi Karibuni" : "Submissions"}
            </h3>
            <span className={`text-[11px] font-semibold ${sunlightMode ? "text-zinc-500" : "text-white/35"}`}>
              {items.length} {language === "sw" ? "rekodi" : "records"}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-14 flex flex-col items-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(16,185,129,0.12)", color: "#34D399", border: "1px solid rgba(16,185,129,0.20)" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <p className={`text-xs font-bold ${sunlightMode ? "text-black" : "text-white"}`}>{t.allSyncedNotice}</p>
              <p className={`text-[11px] max-w-[220px] leading-relaxed text-center ${sunlightMode ? "text-zinc-500" : "text-white/40"}`}>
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
                    className="rounded-[20px] p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-all dk-card-hover"
                    style={sunlightMode ? { background: "#fff", border: "2px solid #000" } : { background: "#111420", border: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className={`text-xs font-bold truncate ${sunlightMode ? "text-black" : "text-white"}`}>
                          {ENTITY_LABEL[item.entityType] ?? item.entityType}
                        </p>
                        {item.farmerName && (
                          <span className={`text-[9px] font-semibold truncate max-w-[80px] ${sunlightMode ? "text-zinc-500" : "text-white/40"}`}>
                            · {item.farmerName}
                          </span>
                        )}
                      </div>
                      <p className={`text-[10px] font-mono ${sunlightMode ? "text-zinc-400" : "text-white/30"}`}>
                        {item.idempotencyKey.slice(0, 14)}…
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border ${meta.bg} ${meta.color} ${meta.border} ${item.status === "uploading" ? "animate-pulse" : ""}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={sunlightMode ? "text-zinc-400" : "text-white/25"}>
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

      {/* Detail modal */}
      {selectedItem && (
        <div className="absolute inset-0 z-50 flex items-end justify-center p-4" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}>
          <div className="w-full max-w-sm max-h-[75vh] flex flex-col rounded-[32px] p-6 shadow-2xl"
            style={{ background: "#111420", border: "1px solid rgba(255,255,255,0.10)" }}>
            <div className="flex items-center justify-between pb-3 mb-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <div>
                <h4 className="text-sm font-bold text-white">{language === "sw" ? "Maelezo" : "Record Detail"}</h4>
                <p className="text-[10px] text-white/35 font-mono">{selectedItem.id}</p>
              </div>
              <button type="button" onClick={() => setSelectedItem(null)} className="w-8 h-8 rounded-full flex items-center justify-center text-white/60 hover:text-white"
                style={{ background: "rgba(255,255,255,0.08)" }}>✕</button>
            </div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 text-xs scroll-hidden">
              {[
                ["Farmer", selectedItem.farmerName],
                ["Entity", ENTITY_LABEL[selectedItem.entityType] ?? selectedItem.entityType],
                ["Operation", selectedItem.operation],
                ["Idempotency Key", selectedItem.idempotencyKey],
                ["Retry Count", String(selectedItem.retryCount || 0)],
                ["Created", selectedItem.createdAt.slice(0, 19).replace("T", " ")],
                selectedItem.serverAckAt ? ["Server Ack", selectedItem.serverAckAt.slice(0, 19).replace("T", " ")] : null,
              ].filter((x): x is [string, string] => x !== null).map(([label, value]) => (
                <div key={label} className="flex justify-between py-1.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <span className="text-white/40">{label}</span>
                  <span className="font-semibold text-white/80 text-right max-w-[180px] break-all">{value}</span>
                </div>
              ))}
              <div className="mt-1">
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full border ${STATUS_META[selectedItem.status]?.bg} ${STATUS_META[selectedItem.status]?.color} ${STATUS_META[selectedItem.status]?.border}`}>
                  <span className={`w-2 h-2 rounded-full ${STATUS_META[selectedItem.status]?.dot}`} />
                  {STATUS_META[selectedItem.status]?.label}
                </span>
              </div>
              {selectedItem.error && (
                <div className="p-2 rounded-xl text-[10px]" style={{ background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.20)", color: "#F87171" }}>
                  {selectedItem.error}
                </div>
              )}
              <div>
                <p className="text-[10px] font-bold uppercase text-white/35 mb-1">Payload</p>
                <pre className="p-2.5 rounded-xl overflow-x-auto max-h-32 text-[9px] font-mono" style={{ background: "#07080D", color: "#34D399" }}>
                  {JSON.stringify(selectedItem.payload, null, 2)}
                </pre>
              </div>
            </div>
            <button type="button" onClick={() => setSelectedItem(null)}
              className="mt-4 w-full py-3 rounded-full font-bold text-xs uppercase tracking-wider text-white"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.10)" }}>
              {t.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
