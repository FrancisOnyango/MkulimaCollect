import { useState, useEffect } from "react"
import { agent, attentionItems, valueChains, workSummary } from "../data"
import StatusChip from "../components/StatusChip"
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

  useEffect(() => { void getAllFarmers().then(setFarmerList) }, [])

  const totalAssigned = Math.max(workSummary.assignedToday, 20)
  const done = Math.max(workSummary.doneToday, farmerList.length)
  const remaining = Math.max(0, totalAssigned - done)
  const progress = Math.min(100, Math.round((done / totalAssigned) * 100))

  const hour = new Date().getHours()
  const greeting = hour < 12
    ? (language === "sw" ? "Habari za asubuhi" : "Good morning")
    : hour < 17
    ? (language === "sw" ? "Habari za mchana" : "Good afternoon")
    : (language === "sw" ? "Habari za jioni" : "Good evening")

  const activeFarmers = farmerList.filter(f =>
    selectedChain === "all" || f.primaryValueChain.toLowerCase() === selectedChain
  )

  const cardStyle = sunlightMode
    ? { background: "#FFFFFF", border: "2px solid #000000" }
    : { background: "#111420", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 4px 24px rgba(0,0,0,0.3)" }

  return (
    <div className={`flex-1 overflow-y-auto scroll-hidden pb-28 travel-glow`}>
      {/* Header */}
      <header className="px-5 pt-3 pb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={agent.avatarUrl}
            alt={agent.name}
            className="w-11 h-11 rounded-full object-cover shrink-0"
            style={{ border: sunlightMode ? "2px solid #000" : "1px solid rgba(255,255,255,0.12)" }}
          />
          <div className="min-w-0">
            <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${sunlightMode ? "text-zinc-600" : "text-white/35"}`}>
              {t.fieldOfficer}
            </p>
            <h1 className={`text-[18px] font-bold tracking-[-0.02em] leading-tight truncate ${sunlightMode ? "text-black" : "text-white"}`}>
              {greeting}
            </h1>
          </div>
        </div>
        <StatusChip isOffline={isOffline} onClick={onNavigateSync} />
      </header>

      <div className="px-5 flex flex-col gap-4">

        {/* Hero Assignment Card */}
        <section
          className="relative overflow-hidden rounded-[30px] p-6 text-white"
          style={sunlightMode ? { background: "#000", border: "2px solid #000" } : {
            background: "linear-gradient(145deg, #0C1E14 0%, #071309 60%, #040A06 100%)",
            border: "1px solid rgba(16,185,129,0.14)",
            boxShadow: "0 24px 60px -10px rgba(0,0,0,0.7), 0 0 60px -20px rgba(16,185,129,0.12), inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          {!sunlightMode && (
            <>
              <div className="pointer-events-none absolute -right-8 -top-8 h-44 w-44 rounded-full blur-3xl" style={{ background: "rgba(16,185,129,0.08)" }} />
              <div className="pointer-events-none absolute right-12 bottom-0 h-28 w-28 rounded-full blur-2xl" style={{ background: "rgba(16,185,129,0.05)" }} />
            </>
          )}

          <div className="relative">
            <p className={`text-[10px] font-bold tracking-[0.2em] uppercase mb-1 ${sunlightMode ? "text-white/60" : "text-emerald-400/70"}`}>
              {t.todaysAssignments}
            </p>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-[64px] font-bold leading-none text-white">{done}</span>
              <span className={`text-2xl font-medium ${sunlightMode ? "text-white/50" : "text-white/30"}`}>/ {totalAssigned}</span>
              <span
                className={`ml-auto text-xs font-bold px-2.5 py-1 rounded-full self-start ${
                  progress >= 100
                    ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/30"
                    : "bg-white/8 text-white/50 border border-white/10"
                }`}
              >
                {progress}%
              </span>
            </div>
            <p className={`text-xs font-medium mb-5 ${sunlightMode ? "text-white/50" : "text-white/40"}`}>
              {remaining > 0 ? `${remaining} ${t.visitsRemaining}` : t.allVisitsComplete}
            </p>

            {/* Progress bar */}
            <div className="h-[3px] rounded-full mb-5 overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(90deg, #10B981, #34D399)",
                  boxShadow: "0 0 10px rgba(16,185,129,0.6)",
                }}
              />
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onCollect}
                className="font-bold text-[11px] py-3 px-4 rounded-2xl active:scale-95 transition-all flex items-center gap-2 text-white"
                style={{
                  background: "linear-gradient(135deg, #10B981, #059669)",
                  boxShadow: "0 4px 20px rgba(16,185,129,0.4)",
                }}
              >
                <span className="text-base leading-none">+</span>
                <span>{t.collectData}</span>
              </button>
              <button
                type="button"
                onClick={onNavigateSync}
                className="font-bold text-[11px] py-3 px-4 rounded-2xl active:scale-95 transition-all flex items-center gap-2 text-white"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.10)",
                }}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${outboxCount > 0 ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}`} />
                <span className="truncate">
                  {outboxCount > 0 ? `${outboxCount} ${t.itemsInQueue}` : t.syncCenterBtn}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Attention Items */}
        {attentionItems.length > 0 && (
          <section
            className="rounded-[22px] p-4"
            style={sunlightMode ? { background: "#fff", border: "2px solid #000" } : {
              background: "rgba(245,158,11,0.08)",
              border: "1px solid rgba(245,158,11,0.18)",
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${sunlightMode ? "text-amber-800" : "text-amber-400"}`}>
                {t.activeTasks}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                sunlightMode ? "bg-amber-100 text-amber-900" : "bg-amber-500/20 text-amber-400"
              }`}>
                {attentionItems.length}
              </span>
            </div>
            {attentionItems.slice(0, 2).map((item, i) => (
              <div
                key={i}
                onClick={() => item.farmerId && onSelectFarmer(item.farmerId)}
                className="flex items-center justify-between text-xs cursor-pointer py-1"
              >
                <span className={`font-semibold ${sunlightMode ? "text-amber-900" : "text-amber-300"}`}>{item.title}</span>
                <span className={`text-[11px] opacity-70 ${sunlightMode ? "text-amber-800" : "text-amber-400"}`}>{item.urgency}</span>
              </div>
            ))}
          </section>
        )}

        {/* Value Chain filter */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className={`text-[10px] font-bold uppercase tracking-[0.16em] ${sunlightMode ? "text-zinc-600" : "text-white/35"}`}>
              {t.primaryValueChain}
            </h2>
            <span className={`text-[11px] font-semibold ${sunlightMode ? "text-zinc-500" : "text-white/35"}`}>
              {farmerList.length} {t.farmers}
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto scroll-hidden -mx-5 px-5 pb-1">
            {valueChains.map(chain => {
              const active = selectedChain === chain.id
              return (
                <button
                  key={chain.id}
                  type="button"
                  onClick={() => setSelectedChain(chain.id)}
                  className="px-3.5 py-2 rounded-full text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 active:scale-95"
                  style={active
                    ? { background: sunlightMode ? "#000" : "#10B981", color: "#fff", boxShadow: sunlightMode ? "none" : "0 4px 16px rgba(16,185,129,0.3)" }
                    : sunlightMode
                    ? { background: "#fff", border: "2px solid #000", color: "#000" }
                    : { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", color: "rgba(255,255,255,0.65)" }
                  }
                >
                  <span>{chain.icon}</span>
                  <span>{chain.label}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Quick action shortcuts */}
        <section className="grid grid-cols-2 gap-2.5">
          {[
            { label: t.newCollection,    sub: language === "sw" ? "Idhini & wasifu"    : "Consent & baseline",   icon: "📋" },
            { label: t.gpsSurvey,        sub: language === "sw" ? "Mipaka ya shamba"   : "Walk farm boundary",   icon: "🛰️" },
            { label: t.productionAudit,  sub: language === "sw" ? "Maziwa / mavuno"    : "Yields & deliveries",  icon: "📊" },
            { label: t.evidenceCapture,  sub: language === "sw" ? "Risiti na stakabadhi" : "Receipts & slips",   icon: "📷" },
          ].map(item => (
            <button
              key={item.label}
              type="button"
              onClick={onCollect}
              className="rounded-[22px] p-3.5 flex items-center gap-2.5 cursor-pointer transition-all active:scale-95 text-left dk-card-hover"
              style={cardStyle}
            >
              <span className="text-xl p-1.5 rounded-xl shrink-0" style={{ background: "rgba(255,255,255,0.08)" }}>{item.icon}</span>
              <div className="min-w-0">
                <p className={`text-xs font-bold leading-tight ${sunlightMode ? "text-black" : "text-white"}`}>{item.label}</p>
                <p className={`text-[10px] mt-0.5 truncate ${sunlightMode ? "text-zinc-500" : "text-white/40"}`}>{item.sub}</p>
              </div>
            </button>
          ))}
        </section>

        {/* Recent farmers */}
        <section className="pb-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-[10px] font-bold uppercase tracking-[0.16em] ${sunlightMode ? "text-zinc-600" : "text-white/35"}`}>
              {t.recentFarmers}
            </h2>
            <button
              type="button"
              onClick={onNavigateSync}
              className={`text-xs font-bold flex items-center gap-1 ${sunlightMode ? "text-black" : "text-emerald-400 hover:text-emerald-300"}`}
            >
              <span>{t.syncCenterBtn}</span><span>›</span>
            </button>
          </div>

          {activeFarmers.length === 0 ? (
            <div className="rounded-[26px] p-7 text-center flex flex-col items-center gap-3" style={cardStyle}>
              <span className="text-3xl">🌱</span>
              <p className={`text-xs font-bold ${sunlightMode ? "text-black" : "text-white"}`}>
                {language === "sw" ? "Hakuna wakulima bado" : "No farmers registered yet"}
              </p>
              <p className={`text-[11px] leading-relaxed max-w-[200px] ${sunlightMode ? "text-zinc-500" : "text-white/40"}`}>
                {language === "sw" ? "Bonyeza + kuanza usajili" : "Tap + to begin registration"}
              </p>
              <button
                type="button"
                onClick={onCollect}
                className="mt-1 px-5 py-2.5 rounded-full text-xs font-bold text-white transition-all active:scale-95"
                style={{ background: "linear-gradient(135deg, #10B981, #059669)", boxShadow: "0 4px 16px rgba(16,185,129,0.4)" }}
              >
                + {language === "sw" ? "Anza Usajili" : "Start Collection"}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {activeFarmers.slice(0, 5).map(farmer => (
                <div
                  key={farmer.id}
                  onClick={() => onSelectFarmer(farmer.id)}
                  className="rounded-[24px] p-4 flex items-center justify-between gap-3 cursor-pointer transition-all dk-card-hover"
                  style={cardStyle}
                >
                  <div className="flex items-center gap-3 min-w-0">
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
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            sunlightMode ? "bg-amber-100 text-amber-800 border border-amber-300" : "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                          }`}>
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
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
