import { useState, useEffect } from "react"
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

  useEffect(() => { void getAllFarmers().then(setFarmerList) }, [])

  const filtered = farmerList.filter(farmer => {
    const q = search.toLowerCase()
    const matchSearch =
      farmer.name.toLowerCase().includes(q) ||
      farmer.id.toLowerCase().includes(q) ||
      farmer.location.toLowerCase().includes(q)
    const matchFilter =
      filter === "All" ||
      (filter === "Needs Work" && farmer.status !== "verified") ||
      (filter === "Unsynced" && farmer.unsynced) ||
      (filter === "Verified" && farmer.status === "verified")
    return matchSearch && matchFilter
  })

  const cardStyle = sunlightMode
    ? { background: "#fff", border: "2px solid #000" }
    : { background: "#111420", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }

  const filterLabels: Record<string, string> = {
    All: language === "sw" ? "Wote" : "All",
    "Needs Work": language === "sw" ? "Inahitaji Kazi" : "Needs Work",
    Unsynced: language === "sw" ? "Haijatumwa" : "Unsynced",
    Verified: language === "sw" ? "Imethibitishwa" : "Verified",
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden travel-glow">
      <ScreenHeader
        title={t.farmers}
        subtitle={`${farmerList.length} ${language === "sw" ? "wamesajiliwa" : "registered"}`}
        sunlightMode={sunlightMode}
        trailing={
          onCollect && (
            <button
              type="button"
              onClick={onCollect}
              className="w-9 h-9 rounded-full flex items-center justify-center active:scale-95 transition-all text-white"
              style={{
                background: "linear-gradient(135deg, #10B981, #059669)",
                boxShadow: "0 4px 16px rgba(16,185,129,0.4)",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>
          )
        }
      />

      {/* Search */}
      <div className="px-5 pb-3">
        <div className="relative flex items-center">
          <svg className="absolute left-4 w-4 h-4 pointer-events-none" style={{ color: "rgba(255,255,255,0.3)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            id="farmer-search"
            className={`w-full rounded-full pl-11 pr-10 py-3 text-xs font-medium focus:outline-none transition-all ${
              sunlightMode ? "bg-white border-2 border-black text-black placeholder-zinc-400" : "dk-input"
            }`}
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} className="absolute right-3.5 p-1 text-white/40 hover:text-white/70">✕</button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2 mt-3 overflow-x-auto scroll-hidden pb-1">
          {filters.map(chip => {
            const active = filter === chip
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setFilter(chip)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 active:scale-95"
                style={active
                  ? sunlightMode
                    ? { background: "#000", color: "#fff" }
                    : { background: "#10B981", color: "#fff", boxShadow: "0 4px 14px rgba(16,185,129,0.3)" }
                  : sunlightMode
                  ? { background: "#fff", border: "2px solid #000", color: "#000" }
                  : { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", color: "rgba(255,255,255,0.55)" }
                }
              >
                {filterLabels[chip]}
              </button>
            )
          })}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto scroll-hidden px-5 pb-28 flex flex-col gap-2.5">
        {filtered.length === 0 ? (
          <div className="text-center py-14 flex flex-col items-center gap-2">
            <span className="text-3xl">🌱</span>
            <p className={`text-sm font-semibold ${sunlightMode ? "text-zinc-700" : "text-white/50"}`}>
              {language === "sw" ? "Hakuna wakulima" : "No farmers found"}
            </p>
          </div>
        ) : (
          filtered.map(farmer => (
            <div
              key={farmer.id}
              onClick={() => onSelectFarmer(farmer.id)}
              className="rounded-[24px] p-4 flex items-center justify-between gap-3 cursor-pointer transition-all dk-card-hover"
              style={cardStyle}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={farmer.imageUrl}
                  alt={farmer.name}
                  className="w-12 h-12 rounded-2xl object-cover shrink-0"
                  style={{ border: sunlightMode ? "2px solid #000" : "1px solid rgba(255,255,255,0.10)" }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-xs font-bold truncate ${sunlightMode ? "text-black" : "text-white"}`}>{farmer.name}</p>
                    {farmer.unsynced && (
                      <span
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                        style={sunlightMode
                          ? { background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d" }
                          : { background: "rgba(245,158,11,0.15)", color: "#FCD34D", border: "1px solid rgba(245,158,11,0.25)" }
                        }
                      >
                        {t.pendingSync}
                      </span>
                    )}
                  </div>
                  <p className={`text-[11px] mt-0.5 truncate ${sunlightMode ? "text-zinc-500" : "text-white/40"}`}>{farmer.location}</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sunlightMode ? "bg-zinc-100 text-black" : "text-white/60"}`}
                      style={sunlightMode ? undefined : { background: "rgba(255,255,255,0.08)" }}
                    >
                      {farmer.primaryValueChain}
                    </span>
                    <span className={`text-[10px] font-mono ${sunlightMode ? "text-zinc-400" : "text-white/30"}`}>{farmer.acres} ac</span>
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className={`font-mono text-xs font-bold ${sunlightMode ? "text-black" : "text-white"}`}>{farmer.completeness}%</span>
                <p className={`text-[10px] mt-1 ${sunlightMode ? "text-zinc-400" : "text-white/30"}`}>{farmer.updated}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
