import { useSyncExternalStore } from "react"

/** Which objects this visitor has opened in 3D, kept on the device only. */
export type TourPassport = Record<string, { seen: string[]; stamped?: string }>

/** Opening this many objects in one room earns its stamp. */
export const STAMP_GOAL = 5

const KEY = "sota_tour_passport"
const CHANGED = "sota-tour-passport"
const EMPTY: TourPassport = {}

let cachedText: string | null = null
let cached: TourPassport = EMPTY

export function parsePassport(text: string | null): TourPassport {
  if (!text) return EMPTY
  try {
    const value: unknown = JSON.parse(text)
    if (!value || typeof value !== "object" || Array.isArray(value)) return EMPTY
    const result: TourPassport = {}
    for (const [room, entry] of Object.entries(value as Record<string, unknown>)) {
      const { seen, stamped } = (entry ?? {}) as { seen?: unknown; stamped?: unknown }
      if (!Array.isArray(seen)) continue
      result[room] = {
        seen: [...new Set(seen.filter((id): id is string => typeof id === "string"))],
        ...(typeof stamped === "string" && /^\d{4}-\d{2}-\d{2}$/.test(stamped) ? { stamped } : {}),
      }
    }
    return result
  } catch {
    return EMPTY
  }
}

export function readPassport(): TourPassport {
  let text: string | null = null
  try {
    text = localStorage.getItem(KEY)
  } catch {
    /* private browsing */
  }
  if (text !== cachedText) {
    cachedText = text
    cached = parsePassport(text)
  }
  return cached
}

function save(passport: TourPassport) {
  try {
    localStorage.setItem(KEY, JSON.stringify(passport))
  } catch {
    /* the visit still works without a record */
  }
  window.dispatchEvent(new Event(CHANGED))
}

export function recordVisit(room: string, object: string, today = new Date()) {
  const passport = readPassport()
  const entry = passport[room] ?? { seen: [] }
  if (entry.seen.includes(object)) return
  const seen = [...entry.seen, object]
  const stamped =
    entry.stamped ?? (seen.length >= STAMP_GOAL ? today.toLocaleDateString("sv-SE") : undefined)
  save({ ...passport, [room]: { seen, ...(stamped ? { stamped } : {}) } })
}

export function clearPassport() {
  save({})
}

function subscribe(notify: () => void) {
  window.addEventListener(CHANGED, notify)
  window.addEventListener("storage", notify)
  return () => {
    window.removeEventListener(CHANGED, notify)
    window.removeEventListener("storage", notify)
  }
}

export function useTourPassport() {
  return useSyncExternalStore(subscribe, readPassport, () => EMPTY)
}
