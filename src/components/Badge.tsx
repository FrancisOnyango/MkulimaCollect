type BadgeVariant =
  | "verified"
  | "incomplete"
  | "draft"
  | "correction"
  | "synced"
  | "unsynced"
  | "inprogress"
  | "pending"

const variants: Record<BadgeVariant, string> = {
  verified: "bg-emerald-50 text-emerald-800 border border-emerald-200/60",
  synced: "bg-zinc-100 text-zinc-800 border border-zinc-200/70",
  incomplete: "bg-amber-50 text-amber-800 border border-amber-200/70",
  inprogress: "bg-zinc-900 text-white border border-zinc-800 shadow-sm",
  pending: "bg-zinc-100 text-zinc-600 border border-zinc-200",
  draft: "bg-zinc-50 text-zinc-500 border border-zinc-200/80",
  correction: "bg-rose-50 text-rose-700 border border-rose-200/70",
  unsynced: "bg-amber-50 text-amber-800 border border-amber-200/70",
}

const labels: Record<BadgeVariant, string> = {
  verified: "Verified",
  synced: "Synced",
  incomplete: "Incomplete",
  inprogress: "In Progress",
  pending: "Pending",
  draft: "Draft",
  correction: "Attention Needed",
  unsynced: "Unsynced",
}

export default function Badge({ variant }: { variant: BadgeVariant }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-tight ${variants[variant]}`}
    >
      {variant === "verified" && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
      )}
      {variant === "unsynced" && (
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
      )}
      {variant === "inprogress" && (
        <span className="w-1.5 h-1.5 rounded-full bg-white inline-block animate-pulse" />
      )}
      {labels[variant]}
    </span>
  )
}
