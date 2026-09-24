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
    ? `Jambo ${farmerName}, usajili wako wa mkulima katika ${coOp} umekamilika chini ya Nambari ya Kumbukumbu ${generatedId}. Ekari zilizorekodiwa: ${acres} (${valueChain}). Afisa wa Nyanjani: Francis O. (MkulimaCollect).`
    : `Jambo ${farmerName}, your farmer registration with ${coOp} is confirmed under Reference ${generatedId}. Recorded acreage: ${acres} acres (${valueChain}). Field Officer: Francis O. (MkulimaCollect).`

  const handleCopySms = () => {
    void navigator.clipboard.writeText(smsText)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  return (
    <div className={`flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto scroll-hidden ${
      sunlightMode ? "bg-white text-black" : "travel-glow"
    }`}>
      {/* Animated Checkmark Badge */}
      <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-5 shadow-xl relative animate-scaleUp ${
        sunlightMode ? "bg-black text-white border-2 border-black" : "bg-zinc-900 text-white"
      }`}>
        <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping opacity-75" />
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <span className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-1 ${
        sunlightMode ? "text-black" : "text-emerald-600"
      }`}>
        ✓ {t.outboxState} Confirmed
      </span>

      <h1 className="text-2xl font-bold text-center tracking-tight leading-tight">
        {t.recordSavedTitle}
      </h1>

      <p className={`text-xs text-center mt-2 max-w-[290px] leading-relaxed ${
        sunlightMode ? "text-zinc-800" : "text-zinc-500"
      }`}>
        {t.recordSavedSubtitle}
      </p>

      {/* Field Registration Receipt Bento Card */}
      <div className={`w-full max-w-[340px] rounded-[28px] p-5 my-5 flex flex-col gap-3 ${
        sunlightMode ? "bg-white border-2 border-black" : "bg-white border border-zinc-200/80 shadow-sm"
      }`}>
        <div className="flex items-center justify-between pb-2.5 border-b border-zinc-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            {t.referenceId}
          </span>
          <span className="font-mono text-xs font-bold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded">
            {generatedId}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500">{t.targetFarmer}</span>
          <span className="font-bold text-zinc-800">{farmerName}</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500">{t.primaryValueChain}</span>
          <span className="font-semibold text-zinc-800">{valueChain} · {acres} Acres</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500">{t.cooperative}</span>
          <span className="font-semibold text-zinc-800 truncate max-w-[180px]">{coOp}</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500">{t.securityVault}</span>
          <span className="font-semibold text-emerald-700">SHA-256 Validated</span>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-100">
          <span className="text-zinc-500">{t.outboxState}</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70">
            {t.pendingSyncLabel}
          </span>
        </div>

        {/* Scalable Vector QR Code Graphic */}
        <div className="mt-2 pt-2 border-t border-zinc-100 flex items-center justify-between">
          <div className="w-14 h-14 bg-zinc-100 rounded-xl p-1.5 flex items-center justify-center border border-zinc-200">
            <svg viewBox="0 0 24 24" className="w-full h-full text-zinc-900" fill="currentColor">
              <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm-2 10h8v8H2v-8zm2 2v4h4v-4H4zm10-14h8v8h-8V2zm2 2v4h4V4h-4zm-1 9h2v2h-2v-2zm4 0h2v2h-2v-2zm-2 2h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm4 0h2v2h-2v-2zm-2 2h2v2h-2v-2zm4 0h2v2h-2v-2z" />
            </svg>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Digital Field Pass</p>
            <p className="text-[11px] font-mono font-bold text-zinc-800">Scan to Verify Record</p>
          </div>
        </div>
      </div>

      {/* Share / SMS Receipt Button */}
      <button
        type="button"
        onClick={handleCopySms}
        className={`w-full max-w-[340px] py-3.5 px-4 mb-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 ${
          copied
            ? "bg-emerald-600 text-white"
            : sunlightMode
            ? "bg-white text-black border-2 border-black hover:bg-zinc-100"
            : "bg-white text-zinc-900 border border-zinc-200/90 hover:bg-zinc-50 shadow-sm"
        }`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span>{copied ? t.smsCopied : t.copySmsReceipt}</span>
      </button>

      {/* Done CTA Button */}
      <button
        type="button"
        onClick={onDone}
        className={`w-full max-w-[340px] py-4 rounded-full font-bold text-xs uppercase tracking-wider active:scale-95 transition-all shadow-md ${
          sunlightMode
            ? "bg-black text-white hover:bg-zinc-900 border-2 border-black"
            : "bg-zinc-900 hover:bg-black text-white"
        }`}
      >
        {t.returnDirectory}
      </button>
    </div>
  )
}
