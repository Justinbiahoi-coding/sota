import { hasSupabaseAuthCookie, shouldCheckSupabaseSession } from "@/lib/middleware-utils"
import { describe, expect, it } from "vitest"

describe("middleware-utils", () => {
  it("detects active Supabase auth cookies", () => {
    expect(hasSupabaseAuthCookie([])).toBe(false)
    expect(hasSupabaseAuthCookie([{ name: "sota_theme", value: "dark" }])).toBe(false)
    expect(hasSupabaseAuthCookie([{ name: "sb-xyz-auth-token", value: "" }])).toBe(false)
    expect(hasSupabaseAuthCookie([{ name: "sb-xyz-auth-token", value: "jwt-abc" }])).toBe(true)
    expect(hasSupabaseAuthCookie([{ name: "sb-xyz-auth-token.0", value: "chunk" }])).toBe(true)
  })

  it("checks the Supabase session only for visitors who already have one", () => {
    expect(shouldCheckSupabaseSession([])).toBe(false)
    expect(shouldCheckSupabaseSession([{ name: "sota_cart", value: "[]" }])).toBe(false)
    expect(shouldCheckSupabaseSession([{ name: "sb-abc-auth-token", value: "tok" }])).toBe(true)
  })
})
