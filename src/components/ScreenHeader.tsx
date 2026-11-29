interface ScreenHeaderProps {
  title: string
  subtitle?: string
  onBack?: () => void
  trailing?: React.ReactNode
  sunlightMode?: boolean
}

export default function ScreenHeader({ title, subtitle, onBack, trailing, sunlightMode = false }: ScreenHeaderProps) {
  return (
    <header
      className={`px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-3.5 sticky top-0 z-20 backdrop-blur-md ${
        sunlightMode ? "bg-white border-b-2 border-black" : "border-b border-white/[0.05]"
      }`}
      style={sunlightMode ? undefined : { background: "rgba(7,8,13,0.88)" }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className={`w-10 h-10 flex items-center justify-center rounded-full active:scale-95 transition-all shrink-0 ${
                sunlightMode
                  ? "bg-white border-2 border-black text-black"
                  : "text-white/70 hover:text-white"
              }`}
              style={sunlightMode ? undefined : {
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.10)",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>
          )}
          <div className="min-w-0">
            <h1 className={`text-[24px] font-bold leading-tight tracking-[-0.03em] truncate ${
              sunlightMode ? "text-black" : "text-white"
            }`}>{title}</h1>
            {subtitle && (
              <p className={`text-xs font-medium mt-0.5 tracking-normal truncate ${
                sunlightMode ? "text-zinc-600" : "text-white/40"
              }`}>{subtitle}</p>
            )}
          </div>
        </div>
        {trailing && <div className="shrink-0">{trailing}</div>}
      </div>
    </header>
  )
}
