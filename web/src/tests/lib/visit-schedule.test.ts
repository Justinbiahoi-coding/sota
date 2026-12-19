import { getMuseumHours, getWashingtonDate, museumVisits } from "@/lib/museum-visit"
import {
  BOOKING_WINDOW_DAYS,
  getLatestVisitDate,
  getVisitSchedule,
  isVisitDate,
} from "@/lib/visit-schedule"
import { describe, expect, it } from "vitest"

const naturalHistory = museumVisits[0]
const hirshhorn = museumVisits[4]
const winterMorning = new Date("2026-12-21T15:05:00Z")

describe("Washington museum schedules", () => {
  it("stops releasing passes beyond the booking window", () => {
    expect(BOOKING_WINDOW_DAYS).toBe(90)
    expect(getLatestVisitDate("2026-12-21")).toBe("2027-03-21")
    expect(getVisitSchedule(naturalHistory, "2027-03-22", winterMorning).issue).toBe("too_far")
    expect(getVisitSchedule(naturalHistory, "2027-03-21", winterMorning).issue).not.toBe("too_far")
  })

  it("uses the local date across midnight and daylight saving time", () => {
    expect(getWashingtonDate(new Date("2026-12-11T04:59:00Z"))).toBe("2026-12-10")
    expect(getWashingtonDate(new Date("2026-07-11T04:00:00Z"))).toBe("2026-07-11")
  })

  it("handles the Christmas closing day and Hirshhorn's Monday opening", () => {
    expect(getMuseumHours(hirshhorn, "2026-12-21")).toEqual({ opens: "12:00", closes: "17:30" })
    expect(getMuseumHours(hirshhorn, "2026-12-22")?.opens).toBe("10:00")
    expect(getMuseumHours(naturalHistory, "2026-12-25")).toBeNull()
    expect(getVisitSchedule(naturalHistory, "2026-12-25", winterMorning)).toMatchObject({
      issue: "closed",
      slots: [],
    })
    expect(getVisitSchedule(hirshhorn, "2026-12-21", winterMorning).slots).toEqual(["14:00-16:00"])
  })

  it("offers only upcoming slots contained in opening hours", () => {
    expect(getVisitSchedule(naturalHistory, "2026-12-22", winterMorning).slots).toEqual([
      "11:00-13:00",
      "14:00-16:00",
    ])
    expect(
      getVisitSchedule(naturalHistory, "2026-12-21", new Date("2026-12-21T16:01:00Z")).slots
    ).toEqual(["14:00-16:00"])
    expect(
      getVisitSchedule(naturalHistory, "2026-07-10", new Date("2026-07-10T15:01:00Z")).slots
    ).toEqual(["14:00-16:00"])
    expect(getVisitSchedule(undefined, "2026-12-22", winterMorning).slots).toHaveLength(4)
  })

  it("rejects missing, impossible and past dates", () => {
    expect(isVisitDate("")).toBe(false)
    expect(isVisitDate("2026-13-01")).toBe(false)
    expect(isVisitDate("2026-02-29")).toBe(false)
    expect(isVisitDate("2028-02-29")).toBe(true)
    expect(getVisitSchedule(naturalHistory, "2026-12-20", winterMorning).issue).toBe("invalid")
  })
})
