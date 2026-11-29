export const API_BASE = "https://staging-api.mkulimascore.com"

export interface SyncOperation {
  local_id: string
  operation_id: string
  entity_type: "farmer" | "farmer_identity" | "consent" | "farm" | "farm_geometry" | "enterprise" | "sector_response"
  operation: "upsert" | "create"
  idempotency_key: string
  payload: Record<string, any>
  schema_version?: string
}

export interface SyncResponse {
  status: "accepted" | "partial" | "rejected"
  sync_batch_id: string
  results: Array<{
    operation_id: string
    status: "canonicalized" | "staged" | "rejected" | "error"
    detail?: string
    msid?: string
  }>
  server_time: string
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem("mkulima:auth:token")
  } catch {
    return null
  }
}

export function setStoredToken(token: string): void {
  try {
    localStorage.setItem("mkulima:auth:token", token)
  } catch {
    // ignore
  }
}

export async function loginAgent(username = "francis.o@mkulima", password = "dev-password"): Promise<string> {
  const form = new URLSearchParams()
  form.append("username", username)
  form.append("password", password)

  const resp = await fetch(`${API_BASE}/api/v1/auth/login/access-token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  })

  if (!resp.ok) {
    throw new Error(`Login failed: ${resp.status}`)
  }

  const data = await resp.json()
  const token = data.access_token
  if (token) {
    setStoredToken(token)
  }
  return token
}

export async function pushSyncBatch(
  changes: SyncOperation[],
  deviceId = "mkulima-pwa-01"
): Promise<SyncResponse> {
  let token = getStoredToken()
  if (!token) {
    // Attempt automatic login with field agent credentials
    try {
      token = await loginAgent()
    } catch {
      // Offline fallback
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const batchId = `batch-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
  const body = {
    device_id: deviceId,
    sync_batch_id: batchId,
    app_version: "1.0.0",
    client_time: new Date().toISOString(),
    changes,
  }

  const resp = await fetch(`${API_BASE}/api/v1/mobile/sync`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })

  if (!resp.ok) {
    const errorText = await resp.text().catch(() => "")
    throw new Error(`Sync rejected (${resp.status}): ${errorText.slice(0, 150)}`)
  }

  return (await resp.json()) as SyncResponse
}

export async function fetchBootstrap(deviceId = "mkulima-pwa-01", appVersion = "1.0.0"): Promise<Record<string, any>> {
  let token = getStoredToken()
  if (!token) {
    try {
      token = await loginAgent()
    } catch {
      // offline — fall through to cache
    }
  }
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (token) headers["Authorization"] = `Bearer ${token}`

  try {
    const resp = await fetch(`${API_BASE}/api/v1/mobile/bootstrap`, {
      method: "POST",
      headers,
      body: JSON.stringify({ agent_id: "current", device_id: deviceId, app_version: appVersion }),
    })
    if (!resp.ok) throw new Error(`Bootstrap ${resp.status}`)
    const data = await resp.json()
    const { saveBootstrap } = await import("./db")
    await saveBootstrap(data)
    return data as Record<string, any>
  } catch {
    const { loadBootstrap } = await import("./db")
    const cached = await loadBootstrap()
    if (cached) return cached.data
    throw new Error("Bootstrap failed and no cached session available")
  }
}

export async function computeSha256(data: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("")
}

export async function compressImage(
  file: File | Blob,
  maxDimension = 1200,
  quality = 0.8
): Promise<{ blob: Blob; dataUrl: string; sha256: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      const img = new Image()
      img.onload = async () => {
        let width = img.width
        let height = img.height
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width)
            width = maxDimension
          } else {
            width = Math.round((width * maxDimension) / height)
            height = maxDimension
          }
        }

        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          reject(new Error("Canvas context unavailable"))
          return
        }

        ctx.drawImage(img, 0, 0, width, height)

        canvas.toBlob(
          async blob => {
            if (!blob) {
              reject(new Error("Image compression failed"))
              return
            }
            const buffer = await blob.arrayBuffer()
            const sha256 = await computeSha256(buffer)
            const dataUrl = canvas.toDataURL("image/jpeg", quality)
            resolve({ blob, dataUrl, sha256 })
          },
          "image/jpeg",
          quality
        )
      }
      img.onerror = () => reject(new Error("Failed to load image for compression"))
      img.src = e.target?.result as string
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export async function getDeviceTelemetry(): Promise<{
  batteryLevel?: number
  isCharging?: boolean
  timestamp: string
  userAgent: string
}> {
  let batteryLevel: number | undefined
  let isCharging: boolean | undefined
  try {
    const nav = navigator as any
    if (nav.getBattery) {
      const b = await nav.getBattery()
      batteryLevel = Math.round(b.level * 100)
      isCharging = b.charging
    }
  } catch {
    // Battery API not supported or restricted
  }

  return {
    batteryLevel,
    isCharging,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
  }
}
