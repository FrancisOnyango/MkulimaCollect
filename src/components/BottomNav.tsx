import { translations, type Language } from "../i18n"

type Tab = "home" | "farmers" | "tasks" | "more"

interface BottomNavProps {
  activeTab: Tab
  language?: Language
  sunlightMode?: boolean
  onTabChange: (tab: Tab) => void
  onCollect: () => void
}

const HomeIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
)

const FarmersIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
)

const TasksIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4"/>
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
)

const MoreIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1.5"/>
    <circle cx="19" cy="12" r="1.5"/>
    <circle cx="5" cy="12" r="1.5"/>
  </svg>
)

export default function BottomNav({
  activeTab,
  language = "en",
  sunlightMode = false,
  onTabChange,
  onCollect,
}: BottomNavProps) {
  const t = translations[language]

  const tab = (id: Tab, Icon: React.FC, label: string) => {
    const active = activeTab === id
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        onClick={() => onTabChange(id)}
        className={`flex items-center justify-center gap-1.5 rounded-full h-11 px-3 transition-all duration-200 ${
          sunlightMode
            ? active ? "bg-black text-white font-bold" : "text-black/40 hover:text-black"
            : active ? "text-white font-bold" : "text-white/35 hover:text-white/60"
        }`}
        style={active && !sunlightMode ? {
          background: "rgba(255,255,255,0.10)",
          boxShadow: "0 0 0 1px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.08)",
        } : undefined}
      >
        <Icon />
        {active && <span className="text-[11px] font-semibold tracking-tight">{label}</span>}
      </button>
    )
  }

  return (
    <nav
      className={`flex items-center justify-between p-1.5 ${
        sunlightMode
          ? "bg-black rounded-full border-2 border-black"
          : "glass-pill-dark rounded-full"
      }`}
    >
      {tab("home", HomeIcon, t.home)}
      {tab("farmers", FarmersIcon, t.farmers)}

      <div className="px-1">
        <button
          type="button"
          aria-label={t.registerFarmerBtn}
          onClick={onCollect}
          className="w-11 h-11 rounded-full text-white flex items-center justify-center active:scale-90 transition-transform"
          style={{
            background: "linear-gradient(135deg, #10B981, #059669)",
            boxShadow: sunlightMode
              ? "none"
              : "0 0 24px rgba(16,185,129,0.5), 0 4px 16px rgba(16,185,129,0.3), 0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>
      </div>

      {tab("tasks", TasksIcon, t.tasks)}
      {tab("more", MoreIcon, t.more)}
    </nav>
  )
}
