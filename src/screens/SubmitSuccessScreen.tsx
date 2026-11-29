import { useState } from "react"
import { translations, type Language } from "../i18n"

interface SubmitSuccessScreenProps {
  farmerName?: string
  farmerData?: {
    acres?: number
    primaryValueChain?: string
    cooperative?: string
    phone?: string
    referenceId?: string
  }
  language?: Language
  sunlightMode?: boolean
  onDone: () => void
}

export default function SubmitSuccessScreen({
  farmerName = "Mary Wanjiku",
  farmerData = {},
  language = "en",
  sunlightMode = false,
  onDone,
}: SubmitSuccessScreenProps) {
  const t = translations[language]
  const [copied, setCopied] = useState(false)
  const generatedId = farmerData.referenceId || `MS-KE-00${Math.floor(4850 + Math.random() * 50)}`
  const acres = farmerData.acres || 3.2
  const valueChain = farmerData.primaryValueChain || "Dairy"
  const coOp = farmerData.cooperative || "Githunguri Dairy Farmers Co-op"

  const smsText = language === "sw"
    ? `Jambo ${farmerName}, usajili wako wa mkulima katika ${coOp} umekamilika chini ya Nambari ya Kumbukumbu ${generatedId}. Ekari zilizorekodiwa: ${acres} (${valueChain}). Afisa wa Nyanjani: Francis O.`
    : `Hi ${farmerName}, your farmer registration with ${coOp} is confirmed. Reference: ${generatedId}. Acreage: ${acres} ac (${valueChain}). Field Officer: Francis O. (MkulimaCollect)`

  const handleCopySms = () => {
    void navigator.clipboard.writeText(smsText)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  const cardStyle = sunlightMode
    ? { background: "#fff", border: "2px solid #000" }
    : { background: "#111420", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 8px 40px rgba(0,0,0,0.5)" }

  return (
    <div className={`flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto scroll-hidden travel-glow`}>
      {/* Success badge */}
      <div className="relative w-20 h-20 rounded-full flex items-center justify-center mb-5">
        <div className="absolute inset-0 rounded-full animate-ping opacity-30" style={{ background: "rgba(16,185,129,0.4)" }} />
        <div
          className="relative w-full h-full rounded-full flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #10B981, #059669)",
            boxShadow: "0 8px 32px rgba(16,185,129,0.4), 0 2px 8px rgba(0,0,0,0.3)",
          }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
      </div>

      <span className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-1 ${sunlightMode ? "text-emerald-700" : "text-emerald-400"}`}>
        ✓ {t.outboxState}
      </span>

      <h1 className={`text-2xl font-bold text-center tracking-tight leading-tight ${sunlightMode ? "text-black" : "text-white"}`}>
        {t.recordSavedTitle}
      </h1>

      <p className={`text-xs text-center mt-2 max-w-[290px] leading-relaxed ${sunlightMode ? "text-zinc-600" : "text-white/40"}`}>
        {t.recordSavedSubtitle}
      </p>

      {/* Receipt card */}
      <div className="w-full max-w-[340px] rounded-[28px] p-5 my-5 flex flex-col gap-3" style={cardStyle}>
        <div className="flex items-center justify-between pb-2.5" style={{ borderBottom: `1px solid ${sunlightMode ? "#e5e7eb" : "rgba(255,255,255,0.08)"}` }}>
          <span className={`text-[10px] font-bold uppercase tracking-wider ${sunlightMode ? "text-zinc-400" : "text-white/35"}`}>
            {t.referenceId}
          </span>
          <span
            className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${sunlightMode ? "bg-zinc-100 text-zinc-900" : "text-emerald-400"}`}
            style={sunlightMode ? undefined : { background: "rgba(16,185,129,0.12)" }}
          >
            {generatedId}
          </span>
        </div>

        {[
          [t.targetFarmer, farmerName],
          [t.primaryValueChain, `${valueChain} · ${acres} ac`],
          [t.cooperative, coOp],
          [t.securityVault, "SHA-256 ✓"],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center justify-between text-xs">
            <span className={sunlightMode ? "text-zinc-500" : "text-white/40"}>{label}</span>
            <span className={`font-semibold truncate max-w-[180px] ${sunlightMode ? "text-zinc-800" : "text-white/80"}`}>{value}</span>
          </div>
        ))}

        <div className="flex items-center justify-between text-xs pt-1" style={{ borderTop: `1px solid ${sunlightMode ? "#e5e7eb" : "rgba(255,255,255,0.08)"}` }}>
          <span className={sunlightMode ? "text-zinc-500" : "text-white/40"}>{t.outboxState}</span>
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: "rgba(245,158,11,0.15)", color: "#FCD34D", border: "1px solid rgba(245,158,11,0.25)" }}
          >
            {t.pendingSyncLabel}
          </span>
        </div>
      </div>

      {/* SMS receipt */}
      <button
        type="button"
        onClick={handleCopySms}
        className="w-full max-w-[340px] py-3.5 px-4 mb-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2"
        style={copied
          ? { background: "linear-gradient(135deg, #10B981, #059669)", color: "#fff", boxShadow: "0 4px 16px rgba(16,185,129,0.4)" }
          : sunlightMode
          ? { background: "#fff", color: "#000", border: "2px solid #000" }
          : { background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.75)", border: "1px solid rgba(255,255,255,0.12)" }
        }
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <span>{copied ? t.smsCopied : t.copySmsReceipt}</span>
      </button>

      {/* Done */}
      <button
        type="button"
        onClick={onDone}
        className="w-full max-w-[340px] py-4 rounded-full font-bold text-xs uppercase tracking-wider active:scale-95 transition-all text-white"
        style={sunlightMode
          ? { background: "#000", border: "2px solid #000" }
          : { background: "linear-gradient(135deg, #10B981, #059669)", boxShadow: "0 8px 32px rgba(16,185,129,0.3)" }
        }
      >
        {t.returnDirectory}
      </button>
    </div>
  )
}
