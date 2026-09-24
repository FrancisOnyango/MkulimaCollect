import { useState } from "react"
import ScreenHeader from "../components/ScreenHeader"
import { farmers, tasks, workSummary } from "../data"

type FilterType = "All" | "Today" | "High"

interface TasksScreenProps {
  onSelectFarmer?: (id: string) => void
}

export default function TasksScreen({ onSelectFarmer }: TasksScreenProps) {
  const [filter, setFilter] = useState<FilterType>("All")
  const [doneIds, setDoneIds] = useState<string[]>([])
  const filters: FilterType[] = ["All", "Today", "High"]

  const filtered = tasks.filter(task => {
    if (doneIds.includes(task.id)) return false
    if (filter === "Today") return task.due === "Today"
    if (filter === "High") return task.priority === "High"
    return true
  })

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <ScreenHeader
        title="Field Missions"
        subtitle={`${workSummary.dueToday} actions due today · assigned itineraries`}
      />

      {/* Quick Action Category Shortcuts */}
      <div className="px-5 pb-3 grid grid-cols-2 gap-2">
        {[
          { label: "New Assessment", desc: "Consent & baseline", icon: "📋" },
          { label: "GPS Survey", desc: "Farm boundary walk", icon: "🛰️" },
          { label: "Production Audit", desc: "Milk / crop yields", icon: "📊" },
          { label: "Evidence Capture", desc: "Receipts & factory slips", icon: "📷" },
        ].map(item => (
          <div
            key={item.label}
            className="bg-white border border-zinc-200/80 rounded-2xl p-2.5 shadow-sm flex items-center gap-2.5 cursor-pointer hover:bg-zinc-50 active:scale-95 transition-all"
          >
            <span className="text-xl p-1.5 bg-zinc-100 rounded-xl">{item.icon}</span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-zinc-900 leading-tight">{item.label}</p>
              <p className="text-[10px] text-zinc-400 mt-0.5 truncate">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="px-5 pb-3 flex gap-2">
        {filters.map(item => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === item
                ? "bg-zinc-900 text-white shadow-sm"
                : "bg-white border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            {item} {item === "Today" ? `(${workSummary.dueToday})` : ""}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="flex-1 overflow-y-auto scroll-hidden px-5 py-2 pb-28 flex flex-col gap-2.5">
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white border border-dashed border-zinc-200 rounded-[28px] p-6">
            <span className="text-2xl mb-2 inline-block">🎉</span>
            <p className="text-sm font-bold text-zinc-800">All caught up!</p>
            <p className="text-xs text-zinc-400 mt-1">No open tasks remaining in this view.</p>
          </div>
        ) : (
          filtered.map(task => {
            const farmer = farmers.find(item => item.name === task.farmer)
            return (
              <div
                key={task.id}
                className="bg-white border border-zinc-200/80 rounded-[24px] p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                      {task.type}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      {task.sector}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      task.due === "Today"
                        ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                        : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    Due {task.due}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-bold text-zinc-900 leading-snug">{task.farmer}</p>
                  <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{task.detail}</p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-zinc-100 mt-1">
                  <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{task.village}</span>
                  </div>

                  <div className="flex gap-2">
                    {farmer && onSelectFarmer && (
                      <button
                        type="button"
                        onClick={() => onSelectFarmer(farmer.id)}
                        className="px-3 py-1.5 rounded-full text-xs font-bold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 active:scale-95 transition-all"
                      >
                        Profile
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDoneIds(ids => [...ids, task.id])}
                      className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-zinc-900 text-white hover:bg-black active:scale-95 transition-all shadow-sm"
                    >
                      Done ✓
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
