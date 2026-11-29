import { useState, useEffect } from "react"
import { agent } from "../data"
import ScreenHeader from "../components/ScreenHeader"
import StatusChip from "../components/StatusChip"
import { getDeviceTelemetry } from "../services/api"
import { translations, type Language } from "../i18n"

interface MoreScreenProps {
  onSync: () => void
  isOffline: boolean
  language?: Language
  sunlightMode?: boolean
  onToggleOffline: () => void
  onToggleLanguage: () => void
  onToggleSunlight: () => void
  onSignOut: () => void
}

export default function MoreScreen({
  onSync,
  isOffline,
  language = "en",
  sunlightMode = false,
  onToggleOffline,
  onToggleLanguage,
  onToggleSunlight,
  onSignOut,
}: MoreScreenProps) {
  const t = translations[language]
  const [telemetry, setTelemetry] = useState<{ batteryLevel?: number; isCharging?: boolean } | null>(null)

  useEffect(() => { void getDeviceTelemetry().then(setTelemetry) }, [])

  const cardStyle = sunlightMode
    ? { background: "#fff", border: "2px solid #000" }
    : { background: "#111420", border: "1px solid rgba(255,255,255,0.08)" }

  const divStyle = sunlightMode
    ? { borderColor: "#000" }
    : { borderColor: "rgba(255,255,255,0.07)" }

  const Row = ({
    icon, label, sub, action, danger = false
  }: { icon: string; label: string; sub?: string; action?: React.ReactNode; danger?: boolean }) => (
    <div className="p-4 flex items-center justify-between gap-3" style={{ borderBottom: `1px solid ${sunlightMode ? "#000" : "rgba(255,255,255,0.07)"}` }}>
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="text-lg p-2 rounded-xl shrink-0"
          style={{ background: sunlightMode ? "#f4f4f4" : "rgba(255,255,255,0.08)" }}
        >{icon}</span>
        <div className="min-w-0">
          <p className={`text-xs font-bold ${sunlightMode ? (danger ? "text-red-700" : "text-black") : (danger ? "text-rose-400" : "text-white")}`}>{label}</p>
          {sub && <p className={`text-[11px] mt-0.5 truncate ${sunlightMode ? "text-zinc-500" : "text-white/40"}`}>{sub}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )

  const Toggle = ({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) => (
    <button
      type="button"
      onClick={onClick}
      className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
        sunlightMode
          ? active ? "bg-black text-white" : "bg-zinc-100 text-black hover:bg-zinc-200"
          : active ? "text-white" : "text-white/60 hover:text-white"
      }`}
      style={!sunlightMode && active ? { background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.14)" } : undefined}
    >
      {label}
    </button>
  )

  return (
    <div className={`flex-1 overflow-y-auto scroll-hidden pb-28 travel-glow`}>
      <ScreenHeader
        title={t.more}
        sunlightMode={sunlightMode}
        trailing={<StatusChip isOffline={isOffline} onClick={onSync} />}
      />

      <div className="px-5 flex flex-col gap-4 mt-1">
        {/* Profile card */}
        <section
          className="rounded-[28px] p-5 flex items-center gap-4"
          style={sunlightMode ? { background: "#fff", border: "2px solid #000" } : {
            background: "linear-gradient(145deg, #161922, #0F1117)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
          }}
        >
          <img
            src={agent.avatarUrl}
            alt={agent.name}
            className="w-16 h-16 rounded-full object-cover shrink-0"
            style={{ border: sunlightMode ? "2px solid #000" : "1px solid rgba(255,255,255,0.14)" }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className={`text-base font-bold truncate ${sunlightMode ? "text-black" : "text-white"}`}>{agent.name}</h2>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${sunlightMode ? "bg-zinc-100 text-zinc-700" : "text-white/50"}`}
                style={sunlightMode ? undefined : { background: "rgba(255,255,255,0.08)" }}
              >
                {agent.agentId}
              </span>
            </div>
            <p className={`text-xs font-semibold mt-0.5 ${sunlightMode ? "text-zinc-700" : "text-white/70"}`}>{agent.role}</p>
            <p className={`text-[11px] mt-0.5 truncate ${sunlightMode ? "text-zinc-400" : "text-white/35"}`}>{agent.org}</p>
            <p className={`text-[11px] truncate ${sunlightMode ? "text-zinc-400" : "text-white/35"}`}>{agent.cluster}</p>
          </div>
        </section>

        {/* Controls */}
        <div className="rounded-[26px] overflow-hidden" style={cardStyle}>
          <Row
            icon="☀️"
            label={t.sunlightMode}
            sub={t.outdoorMode}
            action={
              <Toggle
                active={sunlightMode}
                onClick={onToggleSunlight}
                label={sunlightMode ? (language === "sw" ? "Imewashwa ✓" : "On ✓") : (language === "sw" ? "Washa" : "Enable")}
              />
            }
          />
          <Row
            icon="🌍"
            label="Language / Lugha"
            sub={language === "en" ? "Currently English" : "Kwa sasa ni Kiswahili"}
            action={
              <button
                type="button"
                onClick={onToggleLanguage}
                className={`text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider ${
                  sunlightMode ? "bg-black text-white" : "text-white"
                }`}
                style={sunlightMode ? undefined : { background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.14)" }}
              >
                {language === "en" ? "SW" : "EN"}
              </button>
            }
          />
          <Row
            icon="📡"
            label={t.network}
            sub={isOffline ? t.offlineActive : t.onlineActive}
            action={
              <Toggle
                active={isOffline}
                onClick={onToggleOffline}
                label={isOffline ? (language === "sw" ? "Mtandaoni" : "Go Online") : (language === "sw" ? "Nje ya Mtandao" : "Go Offline")}
              />
            }
          />
          <div
            onClick={onSync}
            className="p-4 flex items-center justify-between cursor-pointer transition-colors"
            style={{ borderBottom: "none" }}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg p-2 rounded-xl" style={{ background: sunlightMode ? "#f4f4f4" : "rgba(255,255,255,0.08)" }}>🔄</span>
              <div>
                <p className={`text-xs font-bold ${sunlightMode ? "text-black" : "text-white"}`}>{t.syncCenterTitle}</p>
                <p className={`text-[11px] mt-0.5 ${sunlightMode ? "text-zinc-500" : "text-white/40"}`}>{t.manageSync}</p>
              </div>
            </div>
            <span className={sunlightMode ? "text-black" : "text-white/40"}>›</span>
          </div>
        </div>

        {/* Device info */}
        <section
          className="rounded-[24px] p-4"
          style={sunlightMode ? { background: "#f4f4f4", border: "2px solid #000" } : {
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className={`font-bold text-[10px] uppercase tracking-wider ${sunlightMode ? "text-zinc-600" : "text-white/35"}`}>
              {t.deviceInfo}
            </span>
            <span className={`font-mono text-[10px] font-bold ${sunlightMode ? "text-emerald-700" : "text-emerald-400"}`}>✓</span>
          </div>
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-[11px]">
            {[
              [language === "sw" ? "Betri" : "Battery", telemetry?.batteryLevel !== undefined ? `${telemetry.batteryLevel}%` : "100%"],
              ["GPS", "WGS84"],
              [language === "sw" ? "Usalama" : "Security", "SHA-256"],
              ["API", "staging"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2">
                <span className={sunlightMode ? "text-zinc-500" : "text-white/35"}>{k}</span>
                <span className={`font-mono font-bold ${sunlightMode ? "text-zinc-800" : "text-white/70"}`}>{v}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Sign out */}
        <button
          type="button"
          onClick={onSignOut}
          className={`w-full py-4 rounded-full font-bold text-xs uppercase tracking-wider active:scale-95 transition-all ${
            sunlightMode
              ? "border-2 border-black text-black bg-white hover:bg-zinc-100"
              : "text-rose-400"
          }`}
          style={sunlightMode ? undefined : {
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.18)",
          }}
        >
          {t.signOut}
        </button>
      </div>
    </div>
  )
}
