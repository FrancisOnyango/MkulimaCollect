interface ScreenHeaderProps {
  title: string
  subtitle?: string
  onBack?: () => void
  trailing?: React.ReactNode
}

export default function ScreenHeader({ title, subtitle, onBack, trailing }: ScreenHeaderProps) {
  return (
    <header className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-3.5 bg-surface/90 backdrop-blur-md sticky top-0 z-20">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-zinc-200 text-zinc-800 shadow-[0_2px_8px_rgba(0,0,0,0.04)] active:scale-95 transition-all shrink-0 hover:bg-zinc-50"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-[24px] font-bold text-zinc-900 leading-tight tracking-[-0.03em] truncate">{title}</h1>
            {subtitle && <p className="text-xs font-medium text-zinc-500 mt-0.5 tracking-normal truncate">{subtitle}</p>}
          </div>
        </div>
        {trailing && <div className="shrink-0">{trailing}</div>}
      </div>
    </header>
  )
}
