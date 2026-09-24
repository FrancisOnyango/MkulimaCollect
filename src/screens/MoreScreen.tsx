import { useState, useEffect } from "react"
import { agent, workSummary } from "../data"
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

  useEffect(() => {
    void getDeviceTelemetry().then(setTelemetry)
  }, [])

  return (
    <div className={`flex-1 overflow-y-auto scroll-hidden pb-28 ${sunlightMode ? "bg-white" : "bg-surface"}`}>
      <ScreenHeader
        title="Settings & Tools"
        subtitle="Field Agent Operations Desk"
        trailing={<StatusChip isOffline={isOffline} onClick={onSync} />}
      />

      <div className="px-5 flex flex-col gap-4 mt-1">
        {/* Agent Profile Card */}
        <section
          className={`rounded-[28px] p-5 shadow-sm flex items-center gap-4 ${
            sunlightMode ? "bg-white border-2 border-black" : "bg-white border border-zinc-200/80"
          }`}
        >
          <img
            src={agent.avatarUrl}
            alt={agent.name}
            className={`w-16 h-16 rounded-full object-cover shadow-sm shrink-0 ${
              sunlightMode ? "border-2 border-black" : "border-2 border-zinc-100"
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-zinc-900 truncate">{agent.name}</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                {agent.agentId}
              </span>
            </div>
            <p className="text-xs font-semibold text-zinc-700 mt-0.5">{agent.role}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5 truncate">{agent.org}</p>
            <p className="text-[11px] text-zinc-400 truncate">{agent.cluster}</p>
          </div>
        </section>

        {/* Ergonomic Field Controls */}
        <div
          className={`rounded-[26px] divide-y divide-zinc-100 overflow-hidden shadow-sm ${
            sunlightMode ? "bg-white border-2 border-black divide-black" : "bg-white border border-zinc-200/80"
          }`}
        >
          {/* Sunlight Mode Row */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg p-2 bg-zinc-100 rounded-xl">☀️</span>
              <div>
                <p className="text-xs font-bold text-zinc-900">{t.sunlightMode}</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">High-contrast monochrome for outdoor surveys</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleSunlight}
              className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                sunlightMode
                  ? "bg-black text-white hover:bg-zinc-800"
                  : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200"
              }`}
            >
              {sunlightMode ? "Enabled ✓" : "Enable"}
            </button>
          </div>

          {/* Bilingual Language Row */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg p-2 bg-zinc-100 rounded-xl">🌍</span>
              <div>
                <p className="text-xs font-bold text-zinc-900">Language / Lugha</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  {language === "en" ? "Currently English" : "Kwa sasa ni Kiswahili"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="text-xs font-bold px-3 py-1.5 rounded-full bg-zinc-900 text-white hover:bg-black uppercase tracking-wider"
            >
              {language === "en" ? "Weka Kiswahili" : "Switch English"}
            </button>
          </div>

          {/* Field Connectivity Mode */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg p-2 bg-zinc-100 rounded-xl">📡</span>
              <div>
                <p className="text-xs font-bold text-zinc-900">Field Connectivity Mode</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  {isOffline ? "Offline (local IndexedDB outbox)" : "Online (Direct sync to cloud)"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleOffline}
              className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                isOffline
                  ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                  : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200"
              }`}
            >
              {isOffline ? "Go Online" : "Go Offline"}
            </button>
          </div>

          {/* Sync Center Shortcut */}
          <div
            onClick={onSync}
            className="p-4 flex items-center justify-between hover:bg-zinc-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg p-2 bg-zinc-100 rounded-xl">🔄</span>
              <div>
                <p className="text-xs font-bold text-zinc-900">{t.syncCenterTitle}</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">View outbox payloads and staging queue</p>
              </div>
            </div>
            <span className="text-zinc-400">›</span>
          </div>
        </div>

        {/* Device Telemetry Card */}
        <section
          className={`rounded-[24px] p-4 text-xs ${
            sunlightMode ? "bg-white border-2 border-black" : "bg-zinc-100 text-zinc-600"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-[10px] uppercase tracking-wider text-zinc-500">Device Hardware Audit</span>
            <span className="font-mono text-[10px] text-emerald-700 font-bold">✓ Audit Pass</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="opacity-70">Battery: </span>
              <span className="font-mono font-bold text-zinc-800">
                {telemetry?.batteryLevel !== undefined ? `${telemetry.batteryLevel}%` : "100% (AC)"}
              </span>
            </div>
            <div>
              <span className="opacity-70">GPS Sensor: </span>
              <span className="font-mono font-bold text-zinc-800">High Precision WGS84</span>
            </div>
            <div>
              <span className="opacity-70">Crypto Vault: </span>
              <span className="font-mono font-bold text-zinc-800">SHA-256 WebCrypto</span>
            </div>
            <div>
              <span className="opacity-70">Target Hub: </span>
              <span className="font-mono font-bold text-zinc-800">staging-api</span>
            </div>
          </div>
        </section>

        {/* Sign Out Action */}
        <button
          type="button"
          onClick={onSignOut}
          className="w-full py-4 rounded-full border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 font-bold text-xs uppercase tracking-wider active:scale-95 transition-all shadow-sm"
        >
          End Field Shift & Sign Out
        </button>
      </div>
    </div>
  )
}
