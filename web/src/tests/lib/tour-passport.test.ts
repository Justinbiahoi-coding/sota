import {
  STAMP_GOAL,
  clearPassport,
  parsePassport,
  readPassport,
  recordVisit,
  useTourPassport,
} from "@/lib/tour-passport"
// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

afterEach(() => localStorage.clear())

describe("tour passport", () => {
  it("ignores damaged data", () => {
    for (const text of [null, "", "{", "[]", "3"]) expect(parsePassport(text)).toEqual({})
    expect(parsePassport('{"a":{"seen":["x","x",4],"stamped":"soon"},"b":{},"c":null}')).toEqual({
      a: { seen: ["x"] },
    })
  })

  it("stamps a room once, on the day the goal is reached", () => {
    const { result } = renderHook(() => useTourPassport())
    act(() => {
      for (let index = 1; index < STAMP_GOAL; index++)
        recordVisit("hirshhorn", "object-" + index, new Date(2026, 11, 1))
    })
    expect(result.current.hirshhorn.stamped).toBeUndefined()
    act(() => recordVisit("hirshhorn", "object-1", new Date(2026, 11, 2)))
    expect(result.current.hirshhorn.seen).toHaveLength(STAMP_GOAL - 1)
    act(() => recordVisit("hirshhorn", "last", new Date(2026, 11, 3)))
    act(() => recordVisit("hirshhorn", "extra", new Date(2026, 11, 4)))
    expect(result.current.hirshhorn.stamped).toBe("2026-12-03")
    act(clearPassport)
    expect(readPassport()).toEqual({})
  })
})
