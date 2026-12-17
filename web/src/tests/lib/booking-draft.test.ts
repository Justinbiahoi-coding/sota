import {
  type BookingDraft,
  clearBookingDraft,
  readBookingDraft,
  saveBookingDraft,
} from "@/lib/booking-draft"
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"

const draft: BookingDraft = {
  museum: "lich-su-tu-nhien",
  date: "2026-12-22",
  slot: "11:00-13:00",
  quantities: { adult: 2 },
}

afterEach(() => {
  sessionStorage.clear()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe("Booking draft", () => {
  it("stores a tab-scoped draft and clears it after use", () => {
    expect(readBookingDraft()).toBeUndefined()
    saveBookingDraft(draft)
    expect(readBookingDraft()).toEqual(draft)
    clearBookingDraft()
    expect(readBookingDraft()).toBeUndefined()
  })

  it("ignores expired and malformed data", () => {
    vi.setSystemTime(new Date("2026-12-21T15:00Z"))
    saveBookingDraft(draft)
    vi.setSystemTime(new Date("2026-12-21T16:01Z"))
    expect(readBookingDraft()).toBeUndefined()
    sessionStorage.setItem("sota_booking_draft", "{")
    expect(readBookingDraft()).toBeUndefined()
    sessionStorage.setItem(
      "sota_booking_draft",
      JSON.stringify({ ...draft, date: "2026-02-30", savedAt: Date.now() })
    )
    expect(readBookingDraft()).toBeUndefined()
    sessionStorage.setItem(
      "sota_booking_draft",
      JSON.stringify({ ...draft, slot: "late", savedAt: Date.now() })
    )
    expect(readBookingDraft()).toBeUndefined()
    sessionStorage.setItem(
      "sota_booking_draft",
      JSON.stringify({ ...draft, quantities: [], savedAt: Date.now() })
    )
    expect(readBookingDraft()).toBeUndefined()
  })

  it("drops invalid quantities and tolerates restricted storage", () => {
    saveBookingDraft({ ...draft, quantities: { adult: 2, child: -2, extra: 1.5 } })
    expect(readBookingDraft()?.quantities).toEqual({ adult: 2 })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    expect(() => saveBookingDraft(draft)).not.toThrow()
    expect(() => clearBookingDraft()).not.toThrow()
  })
})
