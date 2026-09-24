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
    try {
      return (localStorage.getItem("mkulima:lang") as Language) || "en"
    } catch {
      return "en"
    }
  })
  const [sunlightMode, setSunlightMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("mkulima:sunlight") === "true"
    } catch {
      return false
    }
  })
  const [outboxCount, setOutboxCount] = useState(0)

  const t = translations[language]

  // Track online/offline browser state
  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // Poll outbox count
  useEffect(() => {
    const refreshCount = async () => {
      try {
        const items = await getOutboxItems()
        const pending = items.filter(i => i.status !== "synced").length
        setOutboxCount(pending)
      } catch {
        // ignore
      }
    }
    void refreshCount()
    const interval = setInterval(refreshCount, 5000)
    return () => clearInterval(interval)
  }, [])

  const toggleLanguage = () => {
    const next: Language = language === "en" ? "sw" : "en"
    setLanguage(next)
    try {
      localStorage.setItem("mkulima:lang", next)
    } catch {}
  }

  const toggleSunlight = () => {
    const next = !sunlightMode
    setSunlightMode(next)
    try {
      localStorage.setItem("mkulima:sunlight", String(next))
    } catch {}
  }

  const goMain = (nextTab?: Tab) => {
    if (nextTab) setTab(nextTab)
    setScreen({ id: "main", tab: nextTab || tab })
  }

  const showNav = screen.id === "main" || screen.id === "farmer-profile" || screen.id === "sync"

  return (
    <div
      className={`h-[100dvh] max-h-[100dvh] flex items-center justify-center p-0 sm:p-3 overflow-hidden select-none transition-colors ${
        sunlightMode ? "bg-white text-black sunlight-mode" : "bg-[#E8ECEF] text-zinc-900"
      }`}
    >
      <div
        role="application"
        aria-label="MkulimaCollect"
        className={`relative w-full max-w-[430px] h-full sm:h-[96dvh] sm:max-h-[920px] flex flex-col overflow-hidden sm:rounded-[44px] transition-all ${
          sunlightMode
            ? "bg-white border-4 border-black shadow-none"
            : "bg-surface sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)] sm:border sm:border-black/10"
        }`}
      >
        {/* iOS-Style Field Top Control Bar */}
        <div className="shrink-0 h-11 px-5 pt-1.5 flex items-center justify-between z-30 bg-transparent border-b border-black/5">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold tracking-tight text-zinc-900">09:41</span>
            {/* Quick Online/Offline Pill */}
            <button
              type="button"
              onClick={() => setIsOffline(o => !o)}
              className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1 transition-all ${
                isOffline
                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                  : "bg-emerald-100 text-emerald-900 border border-emerald-300"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isOffline ? "bg-amber-600" : "bg-emerald-600"}`} />
              {isOffline ? "Offline" : "Sync On"}
            </button>
          </div>

          {/* Center Dynamic Island / Notch */}
          <div className="w-16 h-3.5 bg-zinc-900 rounded-full flex items-center justify-end px-1.5">
            <span className="w-1 h-1 rounded-full bg-emerald-400" />
          </div>

          {/* Quick Ergonomic Toggles: Sunlight & Language */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {/* Sunlight Mode Toggle */}
            <button
              type="button"
              onClick={toggleSunlight}
              title={sunlightMode ? "Normal Theme" : "Sunlight High-Contrast Mode"}
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-all ${
                sunlightMode
                  ? "bg-black text-white border-2 border-black"
                  : "bg-white/80 hover:bg-white text-zinc-800 border border-zinc-200 shadow-sm"
              }`}
            >
              <span>{sunlightMode ? "☀️" : "🕶️"}</span>
              <span className="hidden xs:inline">{sunlightMode ? "Sun" : "Normal"}</span>
            </button>

            {/* Language Toggle (EN / SW) */}
            <button
              type="button"
              onClick={toggleLanguage}
              title="Toggle English / Kiswahili"
              className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-900 text-white hover:bg-black uppercase tracking-wider shadow-sm transition-all"
            >
              {language === "en" ? "SW" : "EN"}
            </button>
          </div>
        </div>

        {/* Primary Screen Area */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
          {screen.id === "login" && (
            <LoginScreen onLogin={() => goMain("home")} />
          )}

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
                  onToggleOffline={() => setIsOffline(value => !value)}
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
              onToggleOffline={() => setIsOffline(value => !value)}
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

        {/* Floating Bottom Navigation Bar */}
        {showNav && (
          <div className="absolute bottom-5 inset-x-5 z-30 pointer-events-auto">
            <BottomNav
              activeTab={tab}
              onTabChange={next => goMain(next)}
              onCollect={() => setScreen({ id: "new-farmer" })}
            />
          </div>
        )}
      </div>
    </div>
  )
}
