import { TIME_SLOTS, type TimeSlot } from "@/lib/api/types"
import { isVisitDate } from "@/lib/visit-schedule"

export const BOOKING_RESUME_PATH = "/dat-ve?mode=demo&resume=1"
export const BOOKING_SIGN_IN_PATH = `/dang-nhap?next=${encodeURIComponent(BOOKING_RESUME_PATH)}`
const STORAGE_KEY = "sota_booking_draft"
const DRAFT_LIFETIME_MS = 60 * 60 * 1000

export type BookingDraft = {
  museum: string
  date: string
  slot: TimeSlot
  quantities: Record<string, number>
}

export function saveBookingDraft(draft: BookingDraft) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...draft, savedAt: Date.now() }))
  } catch {
    // Booking remains available when session storage is blocked.
  }
}

export function readBookingDraft(): BookingDraft | undefined {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const draft = JSON.parse(raw)
    if (
      !draft ||
      typeof draft.savedAt !== "number" ||
      Date.now() - draft.savedAt > DRAFT_LIFETIME_MS ||
      typeof draft.museum !== "string" ||
      typeof draft.date !== "string" ||
      !isVisitDate(draft.date) ||
      !TIME_SLOTS.includes(draft.slot) ||
      !draft.quantities ||
      typeof draft.quantities !== "object" ||
      Array.isArray(draft.quantities)
    )
      return
    const quantities = Object.fromEntries(
      Object.entries(draft.quantities).filter(
        ([, qty]) => typeof qty === "number" && Number.isSafeInteger(qty) && qty > 0
      )
    ) as Record<string, number>
    return { museum: draft.museum, date: draft.date, slot: draft.slot, quantities }
  } catch {
    return undefined
  }
}

export function clearBookingDraft() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Session storage may be blocked by browser preferences.
  }
}
