import { useState, useEffect } from "react"
import { agent, attentionItems, valueChains, workSummary } from "../data"
import StatusChip from "../components/StatusChip"
import Badge from "../components/Badge"
import { getAllFarmers } from "../services/db"
import { translations, type Language } from "../i18n"
import type { Farmer } from "../data"

interface HomeScreenProps {
  isOffline: boolean
  language?: Language
  sunlightMode?: boolean
  outboxCount?: number
  onNavigateSync: () => void
  onCollect: () => void
  onSelectFarmer: (id: string) => void
}

export default function HomeScreen({
  isOffline,
  language = "en",
  sunlightMode = false,
  outboxCount = 0,
  onNavigateSync,
  onCollect,
  onSelectFarmer,
}: HomeScreenProps) {
  const t = translations[language]
  const [selectedChain, setSelectedChain] = useState("all")
  const [farmerList, setFarmerList] = useState<Farmer[]>([])

  useEffect(() => {
    void getAllFarmers().then(setFarmerList)
  }, [])

  const totalAssigned = Math.max(workSummary.assignedToday, 20)
  const done = Math.max(workSummary.doneToday, farmerList.length)
  const remaining = Math.max(0, totalAssigned - done)
  const progress = Math.min(100, Math.round((done / totalAssigned) * 100))

  const hour = new Date().getHours()
  const greeting = hour < 12
    ? (language === "sw" ? "Habari ya asubuhi" : "Good morning")
    : hour < 17
    ? (language === "sw" ? "Habari za mchana" : "Good afternoon")
    : (language === "sw" ? "Habari za jioni" : "Good evening")

  const activeFarmers = farmerList.filter(f =>
    selectedChain === "all" ? true : f.primaryValueChain.toLowerCase() === selectedChain
  )

  const surface = sunlightMode
    ? "bg-white border-2 border-black"
    : "bg-white border border-zinc-200/80 shadow-sm"

  return (
    <div className={`flex-1 overflow-y-auto scroll-hidden pb-28 ${sunlightMode ? "bg-white" : "travel-glow"}`}>
      {/* Header */}
      <header className="px-5 pt-3 pb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={agent.avatarUrl}
            alt={agent.name}
            className={`w-11 h-11 rounded-full object-cover shadow-sm ${
              sunlightMode ? "border-2 border-black" : "border border-zinc-200"
            }`}
          />
          <div className="min-w-0">
            <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${sunlightMode ? "text-zinc-700" : "text-zinc-400"}`}>
              {t.fieldOfficer}
            </p>
            <h1 className="text-[18px] font-bold text-zinc-900 tracking-[-0.02em] leading-tight truncate">
              {greeting}
            </h1>
          </div>
        </div>
        <StatusChip isOffline={isOffline} onClick={onNavigateSync} />
      </header>

      <div className="px-5 flex flex-col gap-4">

        {/* Assignments Hero Card */}
        <section className={`relative overflow-hidden rounded-[30px] p-6 text-white transition-all ${
          sunlightMode ? "bg-black border-2 border-black" : "dark-hero-card"
        }`}>
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/20 blur-3xl" />

          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-zinc-400">
                {language === "sw" ? "Kazi za Leo" : "Today's Assignments"}
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-[52px] font-bold tracking-tight leading-none text-white">{done}</span>
                <span className="text-2xl text-zinc-400 font-medium">/ {totalAssigned}</span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 font-medium">
                {remaining > 0
                  ? `${remaining} ${language === "sw" ? "zimebaki" : "visits remaining"}`
                  : (language === "sw" ? "Kazi zote zimekamilika" : "All visits complete")}
              </p>
            </div>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              progress >= 100
                ? "bg-emerald-500/30 text-emerald-300 border border-emerald-500/40"
                : "bg-white/10 text-zinc-300 border border-white/10"
            }`}>
              {progress}%
            </span>
          </div>

          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Quick Action Row */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onCollect}
              className="bg-white text-zinc-950 hover:bg-zinc-100 font-bold text-[11px] py-2.5 px-3.5 rounded-2xl active:scale-95 transition-all shadow-md flex items-center gap-2"
            >
              <span className="text-base">+</span>
              <span>{language === "sw" ? "Kusanya data" : "Collect data"}</span>
            </button>
            <button
              type="button"
              onClick={onNavigateSync}
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold text-[11px] py-2.5 px-3.5 rounded-2xl active:scale-95 transition-all flex items-center gap-2"
            >
              <span className={`w-2 h-2 rounded-full ${outboxCount > 0 ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}`} />
              <span>
                {outboxCount > 0
                  ? `${outboxCount} ${language === "sw" ? "subiri" : "pending"}`
                  : (language === "sw" ? "Kituo cha sync" : "Sync centre")}
              </span>
            </button>
          </div>
        </section>

        {/* Attention Items */}
        {attentionItems.length > 0 && (
          <section className={`rounded-[22px] p-4 border ${sunlightMode ? "bg-white border-2 border-black" : "bg-amber-50/80 border-amber-200/80"}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                {language === "sw" ? "Vitendo Vinavyohitajika" : "Action Items Needed"}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-900">
                {attentionItems.length}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {attentionItems.slice(0, 2).map((item, i) => (
                <div
                  key={i}
                  onClick={() => item.farmerId && onSelectFarmer(item.farmerId)}
                  className="flex items-center justify-between text-xs cursor-pointer"
                >
                  <span className="font-semibold text-amber-900">{item.title}</span>
                  <span className="text-[11px] opacity-80 text-amber-800">{item.urgency}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Value Chain Filter */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className={`text-xs font-bold uppercase tracking-[0.16em] ${sunlightMode ? "text-zinc-800" : "text-zinc-400"}`}>
              {t.primaryValueChain}
            </h2>
            <span className="text-[11px] font-semibold text-zinc-500">{farmerList.length} Registered</span>
          </div>
          <div className="flex gap-2 overflow-x-auto scroll-hidden -mx-5 px-5 pb-1">
            {valueChains.map(chain => {
              const active = selectedChain === chain.id
              return (
                <button
                  key={chain.id}
                  type="button"
                  onClick={() => setSelectedChain(chain.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 active:scale-95 ${
                    active
                      ? "bg-zinc-900 text-white shadow-sm"
                      : sunlightMode
                      ? "bg-white border-2 border-black text-black"
                      : "bg-white border border-zinc-200/80 text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  <span>{chain.icon}</span>
                  <span>{chain.label}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Quick Shortcuts */}
        <section className="grid grid-cols-2 gap-2.5">
          {[
            { label: language === "sw" ? "Muundo Mpya" : "New Collection", sub: language === "sw" ? "Idhini & Wasifu" : "Consent & baseline", icon: "📋", action: onCollect },
            { label: language === "sw" ? "Ramani GPS" : "GPS Survey", sub: language === "sw" ? "Mipaka ya shamba" : "Walk farm boundary", icon: "🛰️", action: onCollect },
            { label: language === "sw" ? "Ukaguzi wa Uzalishaji" : "Production Audit", sub: language === "sw" ? "Maziwa / Mavuno" : "Yields & deliveries", icon: "📊", action: onCollect },
            { label: language === "sw" ? "Ushahidi" : "Evidence Capture", sub: language === "sw" ? "Risiti na stakabadhi" : "Receipts & slips", icon: "📷", action: onCollect },
          ].map(item => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`rounded-[22px] p-3 flex items-center gap-2.5 cursor-pointer transition-all active:scale-95 text-left ${surface}`}
            >
              <span className="text-xl p-1.5 bg-zinc-100 rounded-xl">{item.icon}</span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-900 leading-tight">{item.label}</p>
                <p className="text-[10px] text-zinc-400 mt-0.5 truncate">{item.sub}</p>
              </div>
            </button>
          ))}
        </section>

        {/* Recent Farmer Records */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-xs font-bold uppercase tracking-[0.16em] ${sunlightMode ? "text-zinc-800" : "text-zinc-400"}`}>
              {t.recentFarmers}
            </h2>
            <button
              type="button"
              onClick={onNavigateSync}
              className="text-xs font-bold text-zinc-900 hover:text-black flex items-center gap-1"
            >
              <span>{t.syncCenterBtn}</span>
              <span>›</span>
            </button>
          </div>

          {activeFarmers.length === 0 ? (
            <div className={`rounded-[26px] p-6 text-center flex flex-col items-center gap-3 ${surface}`}>
              <span className="text-3xl">🌱</span>
              <p className="text-xs font-bold text-zinc-700">
                {language === "sw" ? "Hakuna wakulima bado" : "No farmers registered yet"}
              </p>
              <p className="text-[11px] text-zinc-500 leading-relaxed max-w-[200px]">
                {language === "sw"
                  ? "Bonyeza + kusanya data kuanza usajili wa wakulima"
                  : "Tap + Collect data to begin farmer registration"}
              </p>
              <button
                type="button"
                onClick={onCollect}
                className={`mt-1 px-5 py-2.5 rounded-full text-xs font-bold transition-all active:scale-95 shadow-sm ${
                  sunlightMode ? "bg-black text-white" : "bg-zinc-900 text-white hover:bg-black"
                }`}
              >
                + {language === "sw" ? "Anza Usajili" : "Start Collection"}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {activeFarmers.slice(0, 5).map(farmer => (
                <div
                  key={farmer.id}
                  onClick={() => onSelectFarmer(farmer.id)}
                  className={`rounded-[24px] p-4 flex items-center justify-between gap-3 cursor-pointer transition-shadow hover:shadow-md ${surface}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={farmer.imageUrl}
                      alt={farmer.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-zinc-100 shadow-sm shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold truncate">{farmer.name}</p>
                        {farmer.unsynced && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                            Outbox
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-500 mt-0.5 truncate">{farmer.location}</p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                          {farmer.primaryValueChain}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono">{farmer.acres} ac</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-mono text-xs font-bold text-zinc-900">{farmer.completeness}%</span>
                    <p className="text-[10px] text-zinc-400 mt-1">{farmer.updated}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
