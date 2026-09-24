import { useState, useEffect } from "react"
import Badge from "../components/Badge"
import ScreenHeader from "../components/ScreenHeader"
import { getAllFarmers } from "../services/db"
import { translations, type Language } from "../i18n"
import type { Farmer } from "../data"

interface FarmersScreenProps {
  onSelectFarmer: (id: string) => void
  onCollect?: () => void
  language?: Language
  sunlightMode?: boolean
}

const filters = ["All", "Needs Work", "Unsynced", "Verified"] as const

export default function FarmersScreen({
  onSelectFarmer,
  onCollect,
  language = "en",
  sunlightMode = false,
}: FarmersScreenProps) {
  const t = translations[language]
  const [farmerList, setFarmerList] = useState<Farmer[]>([])
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<(typeof filters)[number]>("All")

  useEffect(() => {
    void getAllFarmers().then(setFarmerList)
  }, [])

  const filtered = farmerList.filter(farmer => {
    const query = search.toLowerCase()
    const matchesSearch =
      farmer.name.toLowerCase().includes(query) ||
      farmer.id.toLowerCase().includes(query) ||
      farmer.location.toLowerCase().includes(query) ||
      farmer.enterprises.some(e => e.toLowerCase().includes(query))

    const needsWork = farmer.status !== "verified"
    const matchesFilter =
      filter === "All" ||
      (filter === "Needs Work" && needsWork) ||
      (filter === "Unsynced" && farmer.unsynced) ||
      (filter === "Verified" && farmer.status === "verified")

    return matchesSearch && matchesFilter
  })

  return (
    <div className={`flex-1 flex flex-col overflow-hidden ${sunlightMode ? "bg-white" : "bg-surface"}`}>
      <ScreenHeader
        title={t.farmers}
        subtitle={`${farmerList.length} ${t.farmers.toLowerCase()} registered in Kiambu`}
        trailing={
          onCollect && (
            <button
              type="button"
              onClick={onCollect}
              className={`w-9 h-9 rounded-full flex items-center justify-center active:scale-95 transition-all shadow-sm ${
                sunlightMode ? "bg-black text-white border-2 border-black" : "bg-zinc-900 text-white hover:bg-black"
              }`}
              title="Add New Farmer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          )
        }
      />

      {/* Search & Filter Bar */}
      <div className="px-5 pb-3">
        <div className="relative flex items-center">
          <svg
            className="absolute left-4 w-4 h-4 text-zinc-400 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="farmer-search"
            className={`w-full rounded-full pl-11 pr-10 py-3 text-xs font-medium placeholder-zinc-400 focus:outline-none transition-all ${
              sunlightMode
                ? "bg-white border-2 border-black text-black"
                : "bg-white border border-zinc-200/90 text-zinc-900 focus:border-zinc-900 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
            }`}
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3.5 p-1 text-zinc-400 hover:text-zinc-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 mt-3 overflow-x-auto scroll-hidden pb-1">
          {filters.map(chip => (
            <button
              key={chip}
              type="button"
              onClick={() => setFilter(chip)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 active:scale-95 ${
                filter === chip
                  ? "bg-zinc-900 text-white shadow-sm"
                  : sunlightMode
                  ? "bg-white border-2 border-black text-black hover:bg-zinc-100"
                  : "bg-white border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {chip === "All" && t.allSyncedNotice ? (language === "sw" ? "Wote" : "All") : chip}
            </button>
          ))}
        </div>
      </div>

      {/* Directory List */}
      <div className="flex-1 overflow-y-auto scroll-hidden px-5 pb-28 flex flex-col gap-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-zinc-400">
            <p className="text-sm font-medium">No farmers match search</p>
          </div>
        ) : (
          filtered.map(farmer => (
            <div
              key={farmer.id}
              onClick={() => onSelectFarmer(farmer.id)}
              className={`rounded-[24px] p-4 flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer ${
                sunlightMode ? "bg-white border-2 border-black text-black" : "bg-white border border-zinc-200/80 text-zinc-900"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={farmer.imageUrl}
                  alt={farmer.name}
                  className={`w-13 h-13 rounded-2xl object-cover shadow-sm shrink-0 ${
                    sunlightMode ? "border-2 border-black" : "border border-zinc-100"
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold truncate">{farmer.name}</p>
                    {farmer.unsynced && (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        Outbox
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5 truncate">{farmer.location}</p>
                  
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      sunlightMode
                        ? "bg-zinc-100 text-black border border-black"
                        : "bg-zinc-100 text-zinc-700"
                    }`}>
                      {farmer.primaryValueChain}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">{farmer.acres} ac</span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="flex items-center gap-1 justify-end">
                  <span className="font-mono text-xs font-bold text-zinc-900">{farmer.completeness}%</span>
                </div>
                <p className="text-[10px] text-zinc-400 mt-1">{farmer.updated}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
