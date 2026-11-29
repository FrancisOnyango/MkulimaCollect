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

type ProfileTab = "Dossier" | "Holdings" | "Evidence"

const tabs: ProfileTab[] = ["Dossier", "Holdings", "Evidence"]

function msid(id: string) {
  const num = id.replace(/\D/g, "").padStart(6, "0").slice(0, 6)
  return `MS-FMR-${num}`
}

export default function FarmerProfileScreen({ farmerId, onBack, onCollect, onOpenGps }: FarmerProfileScreenProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("Dossier")
  const farmer = getFarmer(farmerId)
  const msidLabel = msid(farmer.id)

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden min-h-0">
      <ScreenHeader
        title={farmer.name}
        subtitle={`${msidLabel} · ${farmer.location}`}
        onBack={onBack}
        trailing={<Badge variant={farmer.status} />}
      />

      {/* Hero Card */}
      <div className="px-5 pb-3">
        <div className="relative h-44 w-full rounded-[28px] overflow-hidden shadow-md">
          <img
            src={farmer.imageUrl}
            alt={farmer.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

          <div className="absolute top-3 left-3 flex gap-2">
            <span className="glass-pill-dark text-white text-[11px] font-bold px-3 py-1 rounded-full">
              {farmer.cooperative}
            </span>
          </div>

          <div className="absolute top-3 right-3">
            <span className="glass-pill text-zinc-900 text-[11px] font-bold px-3 py-1 rounded-full">
              {farmer.acres} ac total
            </span>
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300 font-mono">{msidLabel}</p>
              <h2 className="text-xl font-bold leading-tight mt-0.5">{farmer.name}</h2>
              <p className="text-xs text-zinc-300 mt-0.5">{farmer.phone}</p>
            </div>
            <div className="text-right">
              <span className="text-[28px] font-bold leading-none">{farmer.completeness}%</span>
              <p className="text-[10px] text-zinc-300 uppercase tracking-wider">Complete</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="px-5 pb-2">
        <div className="flex bg-white border border-zinc-200/80 rounded-full p-1 shadow-sm">
          {tabs.map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 text-xs font-bold rounded-full transition-all active:scale-95 ${
                activeTab === tab ? "bg-zinc-900 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scroll-hidden pb-28 px-5 py-3">
        {activeTab === "Dossier" && (
          <DossierTab
            completeness={farmer.completeness}
            unsynced={farmer.unsynced}
            enterprises={farmer.enterprises}
            onCollect={onCollect}
          />
        )}
        {activeTab === "Holdings" && (
          <HoldingsTab onCollect={onCollect} onOpenGps={onOpenGps} />
        )}
        {activeTab === "Evidence" && <EvidenceTab />}
      </div>
    </div>
  )
}

function DossierRow({ label, value, status }: { label: string; value: string; status?: "ok" | "warn" | "missing" }) {
  const dot = status === "ok"
    ? "bg-emerald-500"
    : status === "warn"
    ? "bg-amber-400"
    : status === "missing"
    ? "bg-rose-400"
    : "bg-zinc-300"
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-zinc-100 last:border-0">
      <div className="flex items-center gap-2.5">
        <span className={`w-2 h-2 rounded-full shrink-0 ${dot}`} />
        <span className="text-xs text-zinc-600">{label}</span>
      </div>
      <span className={`text-xs font-bold ${
        status === "ok" ? "text-emerald-700" : status === "warn" ? "text-amber-700" : status === "missing" ? "text-rose-600" : "text-zinc-800"
      }`}>{value}</span>
    </div>
  )
}

function DossierTab({
  completeness,
  unsynced,
  enterprises,
  onCollect,
}: {
  completeness: number
  unsynced: boolean
  enterprises: string[]
  onCollect: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Completeness + Sync bento */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-zinc-200/80 rounded-[24px] p-4 shadow-sm">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-400 mb-1">Profile</p>
          <p className="text-[32px] font-bold text-zinc-900 leading-none">{completeness}%</p>
          <div className="mt-2 h-1.5 rounded-full bg-zinc-100 overflow-hidden">
            <div
              className={`h-full rounded-full ${completeness >= 80 ? "bg-emerald-500" : completeness >= 50 ? "bg-amber-500" : "bg-rose-500"}`}
              style={{ width: `${completeness}%` }}
            />
          </div>
          <p className="text-[10px] text-zinc-500 mt-1.5">Completeness score</p>
        </div>
        <div className="bg-white border border-zinc-200/80 rounded-[24px] p-4 shadow-sm">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-400 mb-1">Sync</p>
          <p className={`text-sm font-bold mt-1 ${unsynced ? "text-amber-700" : "text-emerald-700"}`}>
            {unsynced ? "Outbox" : "Server Acked"}
          </p>
          <span className={`inline-block mt-1.5 text-[9px] font-bold px-2 py-0.5 rounded-full ${
            unsynced ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
          }`}>
            {unsynced ? "Pending upload" : "Canonicalized"}
          </span>
        </div>
      </div>

      {/* Dossier Checklist Card */}
      <div className="bg-white border border-zinc-200/80 rounded-[26px] p-4 shadow-sm">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400 mb-2">Farmer Dossier</h3>
        <DossierRow label="Consent" value="Recorded" status="ok" />
        <DossierRow label="Identity (National ID)" value={completeness > 60 ? "Captured" : "Incomplete"} status={completeness > 60 ? "ok" : "missing"} />
        <DossierRow label="Household" value={completeness > 70 ? "Recorded" : "Partial"} status={completeness > 70 ? "ok" : "warn"} />
        <DossierRow
          label="Farm holdings"
          value="2 farms"
          status="ok"
        />
        <DossierRow
          label="GPS boundaries"
          value="1 of 2 mapped"
          status="warn"
        />
        <DossierRow
          label="Enterprises"
          value={enterprises.slice(0, 2).join(" · ") || "None"}
          status={enterprises.length > 0 ? "ok" : "missing"}
        />
        <DossierRow
          label="Financial records"
          value={completeness >= 80 ? "Complete" : "Incomplete"}
          status={completeness >= 80 ? "ok" : "missing"}
        />
        <DossierRow label="Evidence files" value="6 files" status="ok" />
      </div>

      {/* Quality Dimensions */}
      <div className="bg-white border border-zinc-200/80 rounded-[26px] p-4 shadow-sm">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400 mb-3">Intelligence Readiness</h3>
        {[
          { label: "Completeness", pct: completeness, color: completeness >= 70 ? "bg-emerald-500" : "bg-amber-400" },
          { label: "Data quality", pct: Math.max(50, completeness - 10), color: "bg-blue-500" },
          { label: "Evidence confidence", pct: 65, color: "bg-purple-500" },
          { label: "Assessment readiness", pct: completeness >= 80 ? 72 : 40, color: completeness >= 80 ? "bg-emerald-500" : "bg-rose-400" },
        ].map(dim => (
          <div key={dim.label} className="mb-3 last:mb-0">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] text-zinc-600">{dim.label}</span>
              <span className="text-[11px] font-bold text-zinc-800">{dim.pct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
              <div className={`h-full rounded-full ${dim.color}`} style={{ width: `${dim.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Enterprises */}
      <div className="bg-white border border-zinc-200/80 rounded-[26px] p-4 shadow-sm">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400 mb-3">Registered Enterprises</h3>
        <div className="flex flex-wrap gap-2">
          {enterprises.length > 0 ? enterprises.map(ent => (
            <div key={ent} className="flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 rounded-full px-3.5 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-zinc-800">{ent}</span>
            </div>
          )) : (
            <p className="text-xs text-zinc-500">No enterprises registered yet</p>
          )}
        </div>
      </div>

      {/* Required Actions */}
      <div className="bg-white border border-zinc-200/80 rounded-[26px] p-4 shadow-sm">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400 mb-3">Required Field Actions</h3>
        <div className="space-y-2">
          {[
            { label: "Survey GPS boundary for Parcel 2", priority: "High", done: false },
            { label: "Attach latest milk delivery statement", priority: "High", done: true },
            { label: "Verify cooperative membership record", priority: "Medium", done: false },
          ].map((act, i) => (
            <div key={i} className="flex items-center justify-between py-1.5 border-b border-zinc-100 last:border-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${act.done ? "bg-emerald-500 border-emerald-500 text-white" : "border-zinc-300"}`}>
                  {act.done && (
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </span>
                <span className={`text-xs font-medium truncate ${act.done ? "line-through text-zinc-400" : "text-zinc-800"}`}>
                  {act.label}
                </span>
              </div>
              <span className={`text-[10px] font-bold shrink-0 ml-2 ${act.priority === "High" ? "text-rose-600" : "text-zinc-400"}`}>
                {act.priority}
              </span>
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
    { id: "farm-1", name: "Main Homestead Holding", size: "2.4 acres", tenure: "Freehold Title", status: "GPS Surveyed (3.2m accuracy)", hasBoundary: true, enterprises: ["Dairy", "Maize"] },
    { id: "farm-2", name: "Leased River Plot", size: "1.2 acres", tenure: "5-Year Lease", status: "Boundary Needed", hasBoundary: false, enterprises: ["Horticulture"] },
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
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
              p.hasBoundary ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60" : "bg-amber-50 text-amber-800 border border-amber-200/60"
            }`}>
              {p.status}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 my-2">
            {p.enterprises.map(e => (
              <span key={e} className="text-[10px] font-semibold px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-md">{e}</span>
            ))}
          </div>
          {onOpenGps && (
            <button
              type="button"
              onClick={() => onOpenGps(p.id)}
              className="mt-2 w-full py-2.5 rounded-full text-xs font-bold bg-zinc-900 text-white hover:bg-black active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="3 11 22 2 13 21 11 13 3 11"/>
              </svg>
              <span>{p.hasBoundary ? "View GPS Polygon" : "Walk GPS Boundary"}</span>
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={onCollect}
        className="w-full border-2 border-dashed border-zinc-200 rounded-[24px] py-4 text-xs text-zinc-500 font-bold hover:bg-zinc-50 hover:border-zinc-300 transition-all flex items-center justify-center gap-2"
      >
        + Add New Farm Parcel
      </button>
    </div>
  )
}

function EvidenceTab() {
  const items = [
    { title: "National ID (Front & Back)", type: "Official Identity", status: "Uploaded", date: "14 Aug 2026", ok: true, thumb: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80" },
    { title: "Milk Delivery Statement", type: "Githunguri Dairies", status: "Validated", date: "12 Aug 2026", ok: true, thumb: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=300&q=80" },
    { title: "Dairy Herd Farm Photo", type: "Geotagged Photo", status: "Stored Locally", date: "10 Aug 2026", ok: true, thumb: "https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=300&q=80" },
    { title: "Fertilizer Purchase Receipt", type: "Input Voucher", status: "Pending QA Review", date: "08 Aug 2026", ok: false, thumb: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=300&q=80" },
  ]
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Evidence Files</span>
        <span className="text-[10px] font-semibold text-zinc-500">{items.length} files</span>
      </div>
      {items.map((doc, idx) => (
        <div
          key={idx}
          className="bg-white border border-zinc-200/80 rounded-[22px] p-3 flex items-center gap-3.5 shadow-sm hover:shadow-md transition-all cursor-pointer"
        >
          <img src={doc.thumb} alt={doc.title} className="w-14 h-14 rounded-2xl object-cover border border-zinc-200 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-zinc-900 truncate">{doc.title}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">{doc.type} · {doc.date}</p>
            <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              doc.ok
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}>
              {doc.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
