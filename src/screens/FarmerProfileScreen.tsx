import { useState } from "react"
import Badge from "../components/Badge"
import ScreenHeader from "../components/ScreenHeader"
import { getFarmer } from "../data"

interface FarmerProfileScreenProps {
  farmerId: string
  onBack: () => void
  onCollect: () => void
  onOpenGps?: (farmId: string) => void
}

type ProfileTab = "Overview" | "Holdings" | "Evidence Vault"

const tabs: ProfileTab[] = ["Overview", "Holdings", "Evidence Vault"]

export default function FarmerProfileScreen({ farmerId, onBack, onCollect, onOpenGps }: FarmerProfileScreenProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("Overview")
  const farmer = getFarmer(farmerId)

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden min-h-0">
      <ScreenHeader
        title={farmer.name}
        subtitle={`${farmer.id} · ${farmer.location}`}
        onBack={onBack}
        trailing={<Badge variant={farmer.status} />}
      />

      {/* Hero Cover Card (Ronas IT Destination Hero) */}
      <div className="px-5 pb-3">
        <div className="relative h-44 w-full rounded-[28px] overflow-hidden shadow-md">
          <img
            src={farmer.imageUrl}
            alt={farmer.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

          {/* Floating Pill Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="glass-pill-dark text-white text-[11px] font-bold px-3 py-1 rounded-full">
              {farmer.cooperative}
            </span>
          </div>

          <div className="absolute top-3 right-3">
            <span className="glass-pill text-zinc-900 text-[11px] font-bold px-3 py-1 rounded-full">
              {farmer.acres} Total Acres
            </span>
          </div>

          {/* Bottom Info inside Hero */}
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">Verified Farmer</p>
              <h2 className="text-xl font-bold leading-tight mt-0.5">{farmer.name}</h2>
              <p className="text-xs text-zinc-300 mt-0.5">{farmer.phone} · {farmer.nationalIdMask}</p>
            </div>
            <div className="text-right">
              <span className="text-[26px] font-bold leading-none">{farmer.completeness}%</span>
              <p className="text-[10px] text-zinc-300 uppercase tracking-wider">Complete</p>
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Filter Pills */}
      <div className="px-5 pb-2">
        <div className="flex bg-white border border-zinc-200/80 rounded-full p-1 shadow-sm">
          {tabs.map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 text-xs font-bold rounded-full transition-all active:scale-95 ${
                activeTab === tab
                  ? "bg-zinc-900 text-white shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto scroll-hidden pb-28 px-5 py-3">
        {activeTab === "Overview" && (
          <OverviewTab
            completeness={farmer.completeness}
            unsynced={farmer.unsynced}
            onCollect={onCollect}
            enterprises={farmer.enterprises}
          />
        )}
        {activeTab === "Holdings" && (
          <HoldingsTab
            onCollect={onCollect}
            onOpenGps={onOpenGps}
          />
        )}
        {activeTab === "Evidence Vault" && <EvidenceTab />}
      </div>
    </div>
  )
}

function OverviewTab({
  completeness,
  unsynced,
  onCollect,
  enterprises,
}: {
  completeness: number
  unsynced: boolean
  onCollect: () => void
  enterprises: string[]
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Bento Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-zinc-200/80 rounded-[24px] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">Quality Score</p>
          <p className="text-3xl font-bold text-zinc-900 mt-1">{completeness}%</p>
          <div className="mt-2.5 h-1.5 rounded-full bg-zinc-100 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                completeness >= 80 ? "bg-emerald-500" : completeness >= 50 ? "bg-amber-500" : "bg-rose-500"
              }`}
              style={{ width: `${completeness}%` }}
            />
          </div>
          <p className="text-[11px] text-zinc-500 mt-2">Weighted profile completeness</p>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-[24px] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">Sync Status</p>
          <p className={`text-base font-bold mt-1 ${unsynced ? "text-amber-600" : "text-emerald-700"}`}>
            {unsynced ? "Queued Offline" : "Synchronized"}
          </p>
          <span className="inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
            {unsynced ? "Local Outbox" : "Server Acked"}
          </span>
          <p className="text-[11px] text-zinc-400 mt-1.5">Last validated 2h ago</p>
        </div>
      </div>

      {/* Enterprises Breakdown */}
      <div className="bg-white border border-zinc-200/80 rounded-[24px] p-4 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-400 mb-3">
          Registered Value Chains
        </h3>
        <div className="flex flex-wrap gap-2">
          {enterprises.map(ent => (
            <div key={ent} className="flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-full px-3.5 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-zinc-800">{ent}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Next Required Actions */}
      <div className="bg-white border border-zinc-200/80 rounded-[24px] p-4 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-400 mb-3">
          Required Field Actions
        </h3>
        <div className="space-y-2.5">
          {[
            { label: "Survey GPS boundary for Parcel 2", priority: "High", done: false },
            { label: "Attach latest milk delivery statement", priority: "High", done: true },
            { label: "Verify cooperative share capital record", priority: "Medium", done: false },
          ].map((act, i) => (
            <div key={i} className="flex items-center justify-between py-1.5 border-b border-zinc-100 last:border-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${act.done ? "bg-emerald-500 border-emerald-500 text-white" : "border-zinc-300"}`}>
                  {act.done && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                </span>
                <span className={`text-xs font-medium truncate ${act.done ? "line-through text-zinc-400" : "text-zinc-800"}`}>
                  {act.label}
                </span>
              </div>
              <span className="text-[10px] font-bold text-zinc-400 shrink-0">{act.priority}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onCollect}
          className="mt-4 w-full text-xs font-bold text-white py-3 bg-zinc-900 hover:bg-black rounded-full shadow-sm active:scale-95 transition-all"
        >
          Resume Data Collection
        </button>
      </div>
    </div>
  )
}

function HoldingsTab({ onCollect, onOpenGps }: { onCollect: () => void; onOpenGps?: (id: string) => void }) {
  const parcels = [
    {
      id: "farm-1",
      name: "Main Homestead Holding",
      size: "2.4 acres",
      tenure: "Freehold Title",
      status: "GPS Surveyed (3.2m accuracy)",
      hasBoundary: true,
      enterprises: ["Dairy", "Maize"],
    },
    {
      id: "farm-2",
      name: "Leased River Plot",
      size: "1.2 acres",
      tenure: "5-Year Lease",
      status: "Boundary Needed",
      hasBoundary: false,
      enterprises: ["Horticulture"],
    },
  ]

  return (
    <div className="flex flex-col gap-3.5">
      {parcels.map(p => (
        <div key={p.id} className="bg-white border border-zinc-200/80 rounded-[24px] p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p className="font-bold text-sm text-zinc-900">{p.name}</p>
              <p className="text-xs text-zinc-500 mt-0.5">{p.size} · {p.tenure}</p>
            </div>
            <span
              className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                p.hasBoundary
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60"
                  : "bg-amber-50 text-amber-800 border border-amber-200/60"
              }`}
            >
              {p.status}
            </span>
          </div>

          <div className="flex items-center gap-1.5 my-2">
            {p.enterprises.map(e => (
              <span key={e} className="text-[10px] font-semibold px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-md">
                {e}
              </span>
            ))}
          </div>

          <div className="flex gap-2 mt-3 pt-3 border-t border-zinc-100">
            {onOpenGps && (
              <button
                type="button"
                onClick={() => onOpenGps(p.id)}
                className="flex-1 py-2 rounded-full text-xs font-bold bg-zinc-900 text-white hover:bg-black active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
                <span>{p.hasBoundary ? "View GPS Polygon" : "Walk GPS Boundary"}</span>
              </button>
            )}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={onCollect}
        className="w-full border-2 border-dashed border-zinc-200 rounded-[24px] py-4 text-xs text-zinc-500 font-bold hover:bg-zinc-50 hover:border-zinc-300 transition-all flex items-center justify-center gap-2"
      >
        <span>+ Add New Farm Parcel</span>
      </button>
    </div>
  )
}

function EvidenceTab() {
  const items = [
    {
      title: "National ID (Front & Back)",
      type: "Official Identity",
      status: "Verified",
      date: "14 Aug 2026",
      verified: true,
      thumb: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80",
    },
    {
      title: "Milk Delivery Statement",
      type: "Githunguri Dairies Receipt",
      status: "Verified",
      date: "12 Aug 2026",
      verified: true,
      thumb: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=300&q=80",
    },
    {
      title: "Dairy Herd Farm Photo",
      type: "Geotagged Photo",
      status: "Stored Locally",
      date: "10 Aug 2026",
      verified: true,
      thumb: "https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=300&q=80",
    },
    {
      title: "Fertilizer Purchase Receipt",
      type: "Input Voucher",
      status: "Pending QA Review",
      date: "08 Aug 2026",
      verified: false,
      thumb: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=300&q=80",
    },
  ]

  return (
    <div className="flex flex-col gap-3">
      {items.map((doc, idx) => (
        <div
          key={idx}
          className="bg-white border border-zinc-200/80 rounded-[22px] p-3 flex items-center gap-3.5 shadow-sm hover:shadow-md transition-all cursor-pointer"
        >
          <img
            src={doc.thumb}
            alt={doc.title}
            className="w-14 h-14 rounded-2xl object-cover border border-zinc-200 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-zinc-900 truncate">{doc.title}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">{doc.type} · {doc.date}</p>
            <span
              className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                doc.verified ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
              }`}
            >
              {doc.status}
            </span>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-600 flex items-center justify-center shrink-0 hover:bg-zinc-200"
            title="Preview Evidence"
          >
            👁️
          </button>
        </div>
      ))}
    </div>
  )
}
