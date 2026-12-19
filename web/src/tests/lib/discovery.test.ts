import { existsSync } from "node:fs"
import path from "node:path"
import {
  EARTH_AGE_YEARS,
  crowdEstimates,
  crowdHours,
  crowdSummary,
  crowdWord,
  dailyObjects,
  earthClock,
  getOpenState,
  getWashingtonTime,
  museumAccents,
  museumBySlug,
  museumFacts,
  objectOfTheDay,
  quiz,
  quizReasons,
  scoreQuiz,
  timeline,
  timelineEras,
} from "@/lib/discovery"
import { museumVisits } from "@/lib/museum-visit"
import { describe, expect, it } from "vitest"

const slugs = museumVisits.map(({ slug }) => slug)
const publicFile = (src: string) => path.join(process.cwd(), "public", src)

describe("Washington clock", () => {
  const naturalHistory = museumBySlug("lich-su-tu-nhien")

  it("formats the time in Washington", () => {
    expect(getWashingtonTime(new Date("2026-12-18T16:30:00Z"))).toBe("11:30")
    expect(getWashingtonTime(new Date("2026-07-04T14:05:00Z"))).toBe("10:05")
  })

  it("tells whether a museum is open, opening later or closed", () => {
    expect(getOpenState(naturalHistory, new Date("2026-12-18T16:30:00Z"))).toEqual({
      state: "open",
      closes: "17:30",
      minutesLeft: 360,
    })
    expect(getOpenState(naturalHistory, new Date("2026-12-18T13:00:00Z"))).toEqual({
      state: "later",
      opens: "10:00",
    })
    expect(getOpenState(naturalHistory, new Date("2026-12-18T23:00:00Z"))).toEqual({
      state: "closed",
    })
    expect(getOpenState(naturalHistory, new Date("2026-12-25T16:00:00Z"))).toEqual({
      state: "closed",
    })
  })

  it("falls back to the first museum for an unknown slug", () => {
    expect(museumBySlug("khong-co" as never)).toBe(museumVisits[0])
  })
})

describe("Earth clock", () => {
  it("maps years ago onto one 24-hour day", () => {
    expect(earthClock(EARTH_AGE_YEARS)).toBe("lúc 00:00:00")
    expect(earthClock(EARTH_AGE_YEARS / 2)).toBe("lúc 12:00:00")
    expect(earthClock(66_000_000)).toBe("lúc 23:39:03")
    expect(earthClock(230_000_000)).toMatch(/^lúc 22:47/)
    expect(earthClock(12_000)).toBe("trong giây cuối cùng trước nửa đêm")
  })

  it("has a dated, illustrated entry for every era", () => {
    for (const era of timelineEras) expect(timeline.some((entry) => entry.era === era)).toBe(true)
    for (const entry of timeline) {
      expect(slugs).toContain(entry.museum)
      expect(entry.yearsAgo).toBeGreaterThan(0)
      expect(existsSync(publicFile(entry.image)), entry.image).toBe(true)
    }
    expect(new Set(timeline.map(({ id }) => id)).size).toBe(timeline.length)
  })
})

describe("Object of the day", () => {
  it("is the same all day and changes the next day", () => {
    const today = objectOfTheDay("2026-12-18")
    expect(objectOfTheDay("2026-12-18")).toBe(today)
    expect(objectOfTheDay("2026-12-19")).not.toBe(today)
  })

  it("cycles through every highlight before repeating", () => {
    const start = Date.parse("2026-01-01T00:00:00Z")
    const seen = new Set(
      dailyObjects.map((_, offset) =>
        objectOfTheDay(new Date(start + offset * 86_400_000).toISOString().slice(0, 10))
      )
    )
    expect(seen.size).toBe(dailyObjects.length)
    for (const item of dailyObjects) expect(slugs).toContain(item.museum)
  })
})

describe("Crowd estimates", () => {
  it("gives eight hours per day type, from the opening hour", () => {
    for (const slug of slugs) {
      for (const levels of Object.values(crowdEstimates[slug])) {
        expect(levels).toHaveLength(8)
        for (const level of levels) expect(level).toBeGreaterThanOrEqual(0)
        for (const level of levels) expect(level).toBeLessThanOrEqual(100)
      }
    }
    const portrait = crowdHours(museumBySlug("phong-tranh-chan-dung"), "weekday")
    expect(portrait[0]).toMatchObject({ hour: 11, label: "11:00" })
  })

  it("finds the quietest and busiest hour, ignoring the last one", () => {
    const hours = crowdHours(museumBySlug("nghe-thuat-chau-a"), "weekday")
    const { quietest, busiest } = crowdSummary(hours)
    expect(quietest.label).toBe("10:00")
    expect(busiest.label).toBe("13:00")
    expect(
      crowdSummary([
        ...hours.slice(0, -1).map((hour) => ({ ...hour, level: 50 })),
        { ...hours[7], level: 0 },
      ]).quietest.label
    ).toBe("10:00")
  })

  it("names each level in words", () => {
    expect([90, 60, 40, 10].map(crowdWord)).toEqual(["Rất đông", "Đông", "Vừa phải", "Vắng"])
  })
})

describe("Museum quiz", () => {
  it("only awards points to real museums", () => {
    for (const question of quiz) {
      for (const option of question.options) {
        for (const slug of Object.keys(option.points)) expect(slugs).toContain(slug)
      }
    }
    for (const slug of slugs) {
      expect(quizReasons[slug]).toBeTruthy()
      expect(museumFacts[slug]).toHaveLength(3)
      expect(museumAccents[slug].accent).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it("ranks the museum that matches the answers first", () => {
    expect(scoreQuiz([0, 0, 2, 0])[0]).toEqual({ slug: "lich-su-tu-nhien", score: 10 })
    expect(scoreQuiz([1, 1, 2, 1])[0].slug).toBe("hang-khong-vu-tru")
    expect(scoreQuiz([3, 2, 0, 4])[0].slug).toBe("nghe-thuat-chau-a")
    expect(scoreQuiz([3, 1, 0, 5])[0].slug).toBe("hirshhorn")
    expect(scoreQuiz([2, 3, 1, 2])[0].slug).toBe("lich-su-hoa-ky")
    expect(scoreQuiz([2, 2, 1, 3])[0].slug).toBe("phong-tranh-chan-dung")
  })

  it("keeps the museum order for ties and ignores unknown answers", () => {
    expect(scoreQuiz([]).map(({ slug }) => slug)).toEqual(slugs)
    expect(scoreQuiz([9, 9]).every(({ score }) => score === 0)).toBe(true)
  })
})
