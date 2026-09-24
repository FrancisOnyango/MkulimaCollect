export type FarmerStatus = "verified" | "incomplete" | "draft" | "correction" | "inprogress"

export type Farmer = {
  id: string
  name: string
  location: string
  enterprises: string[]
  status: FarmerStatus
  completeness: number
  updated: string
  unsynced: boolean
  imageUrl: string
  acres: number
  phone: string
  nationalIdMask: string
  cooperative: string
  primaryValueChain: string
  tags: string[]
}

export function getCurrentAgent() {
  try {
    const raw = localStorage.getItem("mkulima:auth:user")
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        name: parsed.full_name || parsed.name || "Field Officer",
        role: parsed.role_name || "Field Officer",
        cluster: parsed.cluster || "Kenya Operations",
        agentId: `AGT-${String(parsed.id || "001").padStart(4, "0")}`,
        org: parsed.institution_name || "Mkulima Network",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80",
      }
    }
  } catch {
    // fallback
  }
  return {
    name: "Francis O.",
    role: "Lead Field Officer",
    cluster: "Kiambu Cluster 04",
    agentId: "AGT-00284",
    org: "Kiambu Agribusiness Network",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80",
  }
}

export const agent = getCurrentAgent()

// Live directory starts empty for real data collection
export const farmers: Farmer[] = []

export const valueChains = [
  { id: "all", label: "All Sectors", icon: "🌱" },
  { id: "dairy", label: "Dairy", icon: "🥛", count: 0 },
  { id: "tea", label: "Tea", icon: "🍃", count: 0 },
  { id: "coffee", label: "Coffee", icon: "☕", count: 0 },
  { id: "avocado", label: "Avocado", icon: "🥑", count: 0 },
  { id: "maize", label: "Maize", icon: "🌽", count: 0 },
]

export const tasks: Array<{
  id: string
  type: string
  farmer: string
  village: string
  priority: "High" | "Medium" | "Low"
  due: string
  detail: string
  sector: string
}> = []

export function getFarmer(id: string): Farmer {
  return farmers.find(farmer => farmer.id === id) ?? {
    id,
    name: "Registered Farmer",
    location: "Kiambu, Kenya",
    enterprises: ["Dairy"],
    status: "inprogress",
    completeness: 80,
    updated: "Today",
    unsynced: true,
    acres: 2.5,
    phone: "+254 700 000 000",
    nationalIdMask: "ID: Verified",
    cooperative: "Cooperative Society",
    primaryValueChain: "Dairy",
    imageUrl: "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80",
    tags: ["New Intake"],
  }
}

export const workSummary = {
  doneToday: 0,
  assignedToday: 0,
  queued: 0,
  dueToday: 0,
  totalAcresMapped: 0,
  activeParcels: 0,
}

export const attentionItems: Array<{ title: string; urgency: string; farmerId: string }> = []
