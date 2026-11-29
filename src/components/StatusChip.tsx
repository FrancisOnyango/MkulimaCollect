interface StatusChipProps {
  isOffline: boolean
  onClick?: () => void
}

export default function StatusChip({ isOffline, onClick }: StatusChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 active:scale-95"
      style={isOffline
        ? { background: "rgba(245,158,11,0.12)", color: "#FCD34D", border: "1px solid rgba(245,158,11,0.22)" }
        : { background: "rgba(16,185,129,0.10)", color: "#34D399", border: "1px solid rgba(16,185,129,0.20)" }
      }
    >
      <span className="relative flex h-2 w-2">
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${isOffline ? "bg-amber-400" : "bg-emerald-400"}`} />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${isOffline ? "bg-amber-400" : "bg-emerald-400"}`} />
      </span>
      <span>{isOffline ? "Offline" : "Live"}</span>
    </button>
  )
}
