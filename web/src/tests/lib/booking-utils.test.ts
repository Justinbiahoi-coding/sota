import { describe, expect, it } from "vitest"
import {
  buildUpcomingDays,
  buildVisitIcsContent,
  DEFAULT_MUSEUMS,
  formatTicketPrice,
  formatVisitDate,
  isSelectionValid,
  museumFromApi,
  resolveInitialMuseumSlug,
} from "@/lib/booking-utils"

describe("museumFromApi & resolveInitialMuseumSlug", () => {
  it("maps known API museum slugs to localized Vietnamese records", () => {
    const mapped = museumFromApi({
      id: "m-1",
      name: "National Air and Space Museum",
      slug: "national-air-and-space-museum",
      description: null,
      address: "600 Independence Ave SW",
      city: "Washington, D.C.",
      cover_image_path: null,
      status: "published",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    })

    expect(mapped.id).toBe("m-1")
    expect(mapped.slug).toBe("hang-khong-vu-tru")
    expect(mapped.name).toBe("Bảo tàng Hàng không và Vũ trụ")
    expect(mapped.address).toBe("600 Independence Ave SW")
  })

  it("preserves unknown API museum slug and name without overwriting with museums[0]", () => {
    const mapped = museumFromApi({
      id: "m-custom",
      name: "National Museum of African Art",
      slug: "national-museum-of-african-art",
      description: null,
      address: null,
      city: null,
      cover_image_path: null,
      status: "published",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    })

    expect(mapped.id).toBe("m-custom")
    expect(mapped.slug).toBe("national-museum-of-african-art")
    expect(mapped.name).toBe("National Museum of African Art")
    expect(mapped.image).toBe("/fossil-hall.webp")
    expect(mapped.address).toBe("National Mall, Washington, D.C.")
  })

  it("resolves initial museum slug and validates catalogue membership", () => {
    expect(resolveInitialMuseumSlug(null)).toBe("")
    expect(resolveInitialMuseumSlug("national-museum-of-natural-history")).toBe("lich-su-tu-nhien")
    expect(resolveInitialMuseumSlug("unknown-slug")).toBe("unknown-slug")

    expect(isSelectionValid(DEFAULT_MUSEUMS, "lich-su-tu-nhien")).toBe(true)
    expect(isSelectionValid(DEFAULT_MUSEUMS, "unknown-slug")).toBe(false)
    expect(isSelectionValid(DEFAULT_MUSEUMS, "")).toBe(false)
  })
})

describe("date, pricing, and calendar export helpers", () => {
  it("formats live VND prices, mock USD cents, and free tickets", () => {
    expect(formatTicketPrice(0, true)).toBe("Miễn phí")
    expect(formatTicketPrice(150000, true)).toContain("150.000")
    expect(formatTicketPrice(2500, false)).toContain("25")
  })

  it("formats visit dates and builds a 7-day strip", () => {
    expect(formatVisitDate("")).toBe("")
    expect(formatVisitDate("2026-12-08")).toContain("2026")

    expect(buildUpcomingDays("")).toEqual([])
    expect(buildUpcomingDays("invalid")).toEqual([])
    const days = buildUpcomingDays("2026-12-07", 7)
    expect(days).toHaveLength(7)
    expect(days[0]).toEqual({ iso: "2026-12-07", weekday: "T2", dayNum: "07", monthLabel: "TH12" })
  })

  it("builds valid RFC 5545 ICS calendar content", () => {
    const ics = buildVisitIcsContent({
      museumName: "Bảo tàng Lịch sử Tự nhiên",
      address: "10th St., Washington\nNational Mall",
      date: "2026-12-10",
      slot: "11:00-13:00",
      code: "BK-ABC123",
    })

    expect(ics).toContain("BEGIN:VCALENDAR")
    expect(ics).toContain("UID:BK-ABC123@sota.smithsonian.local")
    expect(ics).toContain("BEGIN:VTIMEZONE\r\nTZID:America/New_York")
    expect(ics).toContain("RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU")
    expect(ics).toContain("LOCATION:10th St.\\, Washington\\nNational Mall")
    expect(ics).toContain("SUMMARY:Tham quan thử nghiệm")
    expect(ics).toContain("DTSTART;TZID=America/New_York:20261210T110000")
    expect(ics).toContain("DTEND;TZID=America/New_York:20261210T130000")
    expect(ics).toContain("END:VCALENDAR")
  })
})

