import { groupBy, randomCode } from "@/lib/utils"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("groupBy", () => {
  it("groups items by key while keeping their original order", () => {
    const groups = groupBy(
      [
        { id: "a", kind: "ticket" },
        { id: "b", kind: "shop" },
        { id: "c", kind: "ticket" },
      ],
      (item) => item.kind
    )
    expect([...groups.keys()]).toEqual(["ticket", "shop"])
    expect(groups.get("ticket")?.map(({ id }) => id)).toEqual(["a", "c"])
    expect(groups.get("shop")?.map(({ id }) => id)).toEqual(["b"])
  })

  it("returns an empty map for an empty list", () => {
    expect(groupBy([], () => "x").size).toBe(0)
  })
})

describe("randomCode", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("builds codes of the requested length from unambiguous characters", () => {
    const code = randomCode(12)
    expect(code).toHaveLength(12)
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]+$/)
    expect(randomCode()).toHaveLength(8)
  })

  it("still works when the Web Crypto API is unavailable", () => {
    vi.stubGlobal("crypto", undefined)
    expect(randomCode(6)).toMatch(/^[A-HJ-NP-Z2-9]{6}$/)
  })
})
