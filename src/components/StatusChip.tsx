interface StatusChipProps {
  isOffline: boolean
  onClick?: () => void
}

export default function StatusChip({ isOffline, onClick }: StatusChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 active:scale-95 ${
        isOffline
          ? "bg-amber-50 text-amber-800 border border-amber-200/80 shadow-sm"
          : "bg-white/90 text-zinc-900 border border-zinc-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
      }`}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
            isOffline ? "bg-amber-400" : "bg-emerald-400"
          }`}
        />
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${
            isOffline ? "bg-amber-500" : "bg-emerald-600"
          }`}
        />
      </span>
      <span>{isOffline ? "Offline Mode" : "Sync Active"}</span>
    </button>
  )
}
