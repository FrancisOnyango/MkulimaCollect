import { useState, useEffect } from "react"
import BottomNav from "./components/BottomNav"
import LoginScreen from "./screens/LoginScreen"
import HomeScreen from "./screens/HomeScreen"
import FarmersScreen from "./screens/FarmersScreen"
import FarmerProfileScreen from "./screens/FarmerProfileScreen"
import NewFarmerScreen from "./screens/NewFarmerScreen"
import GpsMapScreen from "./screens/GpsMapScreen"
import SyncScreen from "./screens/SyncScreen"
import TasksScreen from "./screens/TasksScreen"
import MoreScreen from "./screens/MoreScreen"
import SubmitSuccessScreen from "./screens/SubmitSuccessScreen"
import { getOutboxItems } from "./services/db"
import { translations, type Language } from "./i18n"

type Tab = "home" | "farmers" | "tasks" | "more"

type Screen =
  | { id: "login" }
  | { id: "main"; tab: Tab }
  | { id: "farmer-profile"; farmerId: string }
  | { id: "new-farmer" }
  | { id: "gps-map"; farmId: string }
  | { id: "sync" }
  | { id: "submit-success"; farmerName?: string; farmerData?: any }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ id: "login" })
  const [tab, setTab] = useState<Tab>("home")
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine)
  const [language, setLanguage] = useState<Language>(() => {
    try { return (localStorage.getItem("mkulima:lang") as Language) || "en" } catch { return "en" }
  })
  const [sunlightMode, setSunlightMode] = useState<boolean>(() => {
    try { return localStorage.getItem("mkulima:sunlight") === "true" } catch { return false }
  })
  const [outboxCount, setOutboxCount] = useState(0)

  const t = translations[language]

  useEffect(() => {
    const up = () => setIsOffline(false)
    const down = () => setIsOffline(true)
    window.addEventListener("online", up)
    window.addEventListener("offline", down)
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down) }
  }, [])

  useEffect(() => {
    const refresh = async () => {
      try {
        const items = await getOutboxItems()
        setOutboxCount(items.filter(i => i.status !== "synced").length)
      } catch {}
    }
    void refresh()
    const id = setInterval(refresh, 5000)
    return () => clearInterval(id)
  }, [])

  const toggleLanguage = () => {
    const next: Language = language === "en" ? "sw" : "en"
    setLanguage(next)
    try { localStorage.setItem("mkulima:lang", next) } catch {}
  }

  const toggleSunlight = () => {
    const next = !sunlightMode
    setSunlightMode(next)
    try { localStorage.setItem("mkulima:sunlight", String(next)) } catch {}
  }

  const goMain = (nextTab?: Tab) => {
    if (nextTab) setTab(nextTab)
    setScreen({ id: "main", tab: nextTab || tab })
  }

  const showNav = screen.id === "main" || screen.id === "farmer-profile" || screen.id === "sync"

  return (
    <div className={`h-[100dvh] max-h-[100dvh] flex items-center justify-center p-0 sm:p-4 overflow-hidden select-none transition-colors ${
      sunlightMode ? "bg-white" : "bg-[#07080D]"
    }`}>
      <div
        role="application"
        aria-label="MkulimaCollect"
        className={`relative w-full max-w-[430px] h-full sm:h-[96dvh] sm:max-h-[920px] flex flex-col overflow-hidden transition-all ${
          sunlightMode
            ? "bg-white border-4 border-black sm:rounded-[44px]"
            : "bg-[#07080D] sm:rounded-[44px] sm:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.06)]"
        } ${sunlightMode ? "sunlight-mode" : ""}`}
      >
        {/* Status bar — respects top safe area on notched phones */}
        <div
          className={`shrink-0 px-4 flex items-center justify-between z-30 ${
            sunlightMode ? "bg-white border-b-2 border-black" : "bg-transparent border-b border-white/[0.05]"
          }`}
          style={{ paddingTop: "max(var(--safe-top), 10px)", paddingBottom: "6px", minHeight: "44px" }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-[7px] overflow-hidden shrink-0"
              style={sunlightMode
                ? { background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.15)" }
                : { background: "#FFFFFF", boxShadow: "0 1px 6px rgba(0,0,0,0.5)" }
              }
            >
              <img src="/mkulima-icon.webp" alt="" className="w-full h-full object-cover" />
            </div>
            <button
              type="button"
              onClick={() => setIsOffline(o => !o)}
              className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1 transition-all ${
                isOffline
                  ? sunlightMode ? "bg-amber-100 text-amber-900 border border-amber-400" : "bg-amber-500/15 text-amber-400 border border-amber-500/25"
                  : sunlightMode ? "bg-emerald-100 text-emerald-900 border border-emerald-400" : "bg-emerald-500/12 text-emerald-400 border border-emerald-500/20"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isOffline ? "bg-amber-500" : "bg-emerald-500 animate-pulse"}`} />
              {isOffline ? (language === "sw" ? "Nje" : "Offline") : (language === "sw" ? "Mtandaoni" : "Live")}
            </button>
          </div>

          {/* Dynamic island */}
          <div className={`w-16 h-3.5 rounded-full flex items-center justify-end px-1.5 ${
            sunlightMode ? "bg-black" : "bg-zinc-900"
          }`}>
            <span className="w-1 h-1 rounded-full bg-emerald-400" />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSunlight}
              title={t.sunlightMode}
              className={`text-[10px] font-bold w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                sunlightMode
                  ? "bg-black text-white"
                  : "bg-white/8 hover:bg-white/14 text-white/70"
              }`}
            >
              {sunlightMode ? "☀️" : "🕶️"}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider transition-all ${
                sunlightMode ? "bg-black text-white" : "bg-white/8 hover:bg-white/14 text-white/70"
              }`}
            >
              {language === "en" ? "SW" : "EN"}
            </button>
          </div>
        </div>

        {/* Screen area */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
          {screen.id === "login" && <LoginScreen onLogin={() => goMain("home")} language={language} />}

          {screen.id === "main" && (
            <div className="flex-1 flex flex-col overflow-hidden min-h-0">
              {tab === "home" && (
                <HomeScreen
                  isOffline={isOffline}
                  language={language}
                  sunlightMode={sunlightMode}
                  outboxCount={outboxCount}
                  onNavigateSync={() => setScreen({ id: "sync" })}
                  onCollect={() => setScreen({ id: "new-farmer" })}
                  onSelectFarmer={id => setScreen({ id: "farmer-profile", farmerId: id })}
                />
              )}
              {tab === "farmers" && (
                <FarmersScreen
                  language={language}
                  sunlightMode={sunlightMode}
                  onSelectFarmer={id => setScreen({ id: "farmer-profile", farmerId: id })}
                  onCollect={() => setScreen({ id: "new-farmer" })}
                />
              )}
              {tab === "tasks" && (
                <TasksScreen onSelectFarmer={id => setScreen({ id: "farmer-profile", farmerId: id })} />
              )}
              {tab === "more" && (
                <MoreScreen
                  onSync={() => setScreen({ id: "sync" })}
                  isOffline={isOffline}
                  language={language}
                  sunlightMode={sunlightMode}
                  onToggleOffline={() => setIsOffline(v => !v)}
                  onToggleLanguage={toggleLanguage}
                  onToggleSunlight={toggleSunlight}
                  onSignOut={() => setScreen({ id: "login" })}
                />
              )}
            </div>
          )}

          {screen.id === "farmer-profile" && (
            <FarmerProfileScreen
              farmerId={screen.farmerId}
              onBack={() => goMain("farmers")}
              onCollect={() => setScreen({ id: "new-farmer" })}
              onOpenGps={farmId => setScreen({ id: "gps-map", farmId })}
            />
          )}

          {screen.id === "new-farmer" && (
            <NewFarmerScreen
              onBack={() => goMain()}
              onGpsMap={farmId => setScreen({ id: "gps-map", farmId })}
              language={language}
              sunlightMode={sunlightMode}
              onComplete={(name, data) => setScreen({ id: "submit-success", farmerName: name, farmerData: data })}
            />
          )}

          {screen.id === "gps-map" && (
            <GpsMapScreen
              farmId={screen.farmId}
              onBack={() => setScreen({ id: "new-farmer" })}
              onSave={() => setScreen({ id: "new-farmer" })}
            />
          )}

          {screen.id === "sync" && (
            <SyncScreen
              onBack={() => goMain()}
              isOffline={isOffline}
              language={language}
              sunlightMode={sunlightMode}
              onToggleOffline={() => setIsOffline(v => !v)}
            />
          )}

          {screen.id === "submit-success" && (
            <SubmitSuccessScreen
              farmerName={screen.farmerName}
              farmerData={screen.farmerData}
              language={language}
              sunlightMode={sunlightMode}
              onDone={() => goMain("farmers")}
            />
          )}
        </div>

        {/* Floating bottom nav — respects bottom safe area on home-indicator phones */}
        {showNav && (
          <div
            className="absolute inset-x-4 z-30 pointer-events-auto"
            style={{ bottom: "max(calc(var(--safe-bottom) + 8px), 20px)" }}
          >
            <BottomNav
              activeTab={tab}
              language={language}
              sunlightMode={sunlightMode}
              onTabChange={next => goMain(next)}
              onCollect={() => setScreen({ id: "new-farmer" })}
            />
          </div>
        )}
      </div>
    </div>
  )
}
