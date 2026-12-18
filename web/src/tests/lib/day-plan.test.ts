import { MAX_STOPS, planDay, toMinutes, toTime, walkingMinutes } from "@/lib/day-plan"
import { museumVisits } from "@/lib/museum-visit"
import { describe, expect, it } from "vitest"

describe("day plan", () => {
  it("converts times and estimates walks", () => {
    expect(toTime(toMinutes("09:05"))).toBe("09:05")
    expect(walkingMinutes("hirshhorn", "hirshhorn")).toBe(0)
    expect(walkingMinutes("hirshhorn", "nghe-thuat-chau-a")).toBeLessThan(
      walkingMinutes("hirshhorn", "phong-tranh-chan-dung")
    )
  })

  it("returns nothing without a museum and never exceeds the limit", () => {
    expect(planDay([])).toBeNull()
    const plan = planDay(
      museumVisits.map(({ slug }) => slug),
      { minutes: 60 }
    )!
    expect(plan.stops.filter(({ kind }) => kind === "museum")).toHaveLength(MAX_STOPS)
  })

  it("visits the museum that opens late last and leaves time for lunch", () => {
    const plan = planDay(["phong-tranh-chan-dung", "lich-su-tu-nhien", "lich-su-hoa-ky"], {
      minutes: 90,
    })!
    expect(plan.stops.at(-1)).toMatchObject({ kind: "museum", slug: "phong-tranh-chan-dung" })
    expect(plan.stops.some(({ kind }) => kind === "lunch")).toBe(true)
    expect(plan.late).toEqual([])
  })

  it("waits for a late Monday opening", () => {
    const plan = planDay(["hirshhorn"], { date: "2027-01-04" })!
    expect(plan.stops[0]).toMatchObject({ arrive: 720, wait: 120 })
  })

  it("warns when a visit runs past closing or falls on Christmas", () => {
    expect(planDay(["hirshhorn"], { start: 1000, minutes: 120 })!.late).toEqual(["hirshhorn"])
    expect(planDay(["hirshhorn"], { date: "2026-12-25" })!.late).toEqual(["hirshhorn"])
  })
})
