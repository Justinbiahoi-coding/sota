import { describe, expect, it } from "vitest"
import {
  hasSupabaseAuthCookie,
  isProtectedRoute,
  shouldCheckSupabaseSession,
} from "@/lib/middleware-utils"

describe("middleware-utils", () => {
  it("detects protected routes accurately", () => {
    expect(isProtectedRoute("/don-hang")).toBe(true)
    expect(isProtectedRoute("/don-hang/123")).toBe(true)
    expect(isProtectedRoute("/ve-cua-toi")).toBe(true)
    expect(isProtectedRoute("/")).toBe(false)
    expect(isProtectedRoute("/dat-ve")).toBe(false)
    expect(isProtectedRoute("/don-hang-nhap")).toBe(false)
  })

  it("detects active Supabase auth cookies", () => {
    expect(hasSupabaseAuthCookie([])).toBe(false)
    expect(hasSupabaseAuthCookie([{ name: "sota_theme", value: "dark" }])).toBe(false)
    expect(hasSupabaseAuthCookie([{ name: "sb-xyz-auth-token", value: "" }])).toBe(false)
    expect(hasSupabaseAuthCookie([{ name: "sb-xyz-auth-token", value: "jwt-abc" }])).toBe(true)
    expect(hasSupabaseAuthCookie([{ name: "sb-xyz-auth-token.0", value: "chunk" }])).toBe(true)
  })

  it("checks Supabase session only for protected routes or authenticated visitors", () => {
    expect(shouldCheckSupabaseSession("/", [])).toBe(false)
    expect(shouldCheckSupabaseSession("/dat-ve", [])).toBe(false)
    expect(shouldCheckSupabaseSession("/don-hang", [])).toBe(true)
    expect(shouldCheckSupabaseSession("/", [{ name: "sb-abc-auth-token", value: "tok" }])).toBe(
      true
    )
  })
})

