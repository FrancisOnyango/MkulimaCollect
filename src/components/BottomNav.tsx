import { translations, type Language } from "../i18n"

type Tab = "home" | "farmers" | "tasks" | "more"

interface BottomNavProps {
  activeTab: Tab
  language?: Language
  onTabChange: (tab: Tab) => void
  onCollect: () => void
}

const HomeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
)

const FarmersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
)

const TasksIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4"/>
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
)

const MoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/>
  </svg>
)

export default function BottomNav({ activeTab, language = "en", onTabChange, onCollect }: BottomNavProps) {
  const t = translations[language]

  const tabItem = (id: Tab, Icon: React.FC, label: string) => {
    const active = activeTab === id
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        onClick={() => onTabChange(id)}
        className={`flex items-center justify-center gap-1.5 transition-all duration-200 rounded-full h-11 px-3 ${
          active
            ? "bg-white text-zinc-950 font-bold shadow-sm"
            : "text-zinc-400 hover:text-white"
        }`}
      >
        <Icon />
        {active && <span className="text-xs font-semibold tracking-tight">{label}</span>}
      </button>
    )
  }

  return (
    <nav className="flex items-center justify-between bg-[#0E1013] border border-white/10 rounded-full p-1.5 shadow-[0_16px_36px_rgba(0,0,0,0.32)]">
      {tabItem("home", HomeIcon, t.home)}
      {tabItem("farmers", FarmersIcon, t.farmers)}

      <div className="px-1">
        <button
          type="button"
          aria-label={t.registerFarmerBtn}
          onClick={onCollect}
          className="w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)] active:scale-90 transition-transform"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>
      </div>

      {tabItem("tasks", TasksIcon, t.tasks)}
      {tabItem("more", MoreIcon, t.more)}
    </nav>
  )
}
