import { describe, expect, it } from "vitest"
import {
  buildAuthHref,
  buildBarcodePattern,
  buildPatronSerial,
  evaluatePasswordStrength,
  getSafeRedirect,
  translateAuthError,
  translateAuthErrorCode,
} from "@/lib/auth-errors"

describe("translateAuthError", () => {
  it("translates known Supabase English auth error messages to Vietnamese", () => {
    expect(translateAuthError("Invalid login credentials")).toContain("chưa chính xác")
    expect(translateAuthError("Email not confirmed")).toContain("chưa xác nhận")
    expect(translateAuthError("User already registered")).toContain("đã được đăng ký")
    expect(translateAuthError("Password should be at least 8 characters")).toContain("tối thiểu 8")
    expect(translateAuthError("For security purposes, rate limit exceeded")).toContain("quá nhanh")
    expect(translateAuthError("New password should be different from the old password")).toContain(
      "khác với mật khẩu hiện tại"
    )
    expect(translateAuthError("Auth session missing!")).toContain("hết hạn")
    expect(translateAuthError("invalid_link")).toContain("không hợp lệ")
    expect(translateAuthError("Unable to validate email address: invalid format")).toContain(
      "không hợp lệ"
    )
    expect(translateAuthError("Failed to fetch")).toContain("kết nối")
  })

  it("keeps existing Vietnamese messages intact and falls back safely", () => {
    expect(translateAuthError("Lỗi xác thực tùy chỉnh")).toBe("Lỗi xác thực tùy chỉnh")
    expect(translateAuthError("")).toContain("Không thể hoàn tất")
    expect(translateAuthError(null)).toContain("Không thể hoàn tất")
    expect(translateAuthError("Unknown error xyz")).toContain("Không thể hoàn tất")
  })
})

describe("evaluatePasswordStrength", () => {
  it("scores passwords from empty to very strong", () => {
    expect(evaluatePasswordStrength("")).toEqual({ score: 0, label: "Chưa nhập mật khẩu" })
    expect(evaluatePasswordStrength("abc").score).toBe(1)
    expect(evaluatePasswordStrength("abcdefgh").score).toBe(1)
    expect(evaluatePasswordStrength("Abcdefgh").score).toBe(2)
    expect(evaluatePasswordStrength("Abcdefg1").score).toBe(3)
    expect(evaluatePasswordStrength("SuperAdmin@2026").score).toBe(4)
  })
})

describe("translateAuthErrorCode", () => {
  it("maps known callback codes and falls back to a generic message", () => {
    expect(translateAuthErrorCode("invalid_link")).toContain("hết hạn")
    expect(translateAuthErrorCode("<script>")).not.toContain("<script>")
    expect(translateAuthErrorCode(null)).toBeTruthy()
  })
})

describe("getSafeRedirect & buildAuthHref", () => {
  it("rejects protocol-relative and backslash paths that leave the site", () => {
    expect(getSafeRedirect("//evil.com")).toBe("/tai-khoan")
    expect(getSafeRedirect("/\\evil.com")).toBe("/tai-khoan")
    expect(getSafeRedirect("/.//evil.com")).toBe("/tai-khoan")
  })

  it("allows safe internal routes and blocks open redirects (CWE-601)", () => {
    expect(getSafeRedirect("/dat-ve")).toBe("/dat-ve")
    expect(getSafeRedirect("/dat-ve?museum=lich-su-tu-nhien#step")).toBe(
      "/dat-ve?museum=lich-su-tu-nhien#step"
    )
    expect(getSafeRedirect("/")).toBe("/")

    // Blocked values
    expect(getSafeRedirect(null)).toBe("/tai-khoan")
    expect(getSafeRedirect("//evil.example")).toBe("/tai-khoan")
    expect(getSafeRedirect("/\\evil.example")).toBe("/tai-khoan")
    expect(getSafeRedirect("/\tevil.example")).toBe("/tai-khoan")
    expect(getSafeRedirect("/\revil.example")).toBe("/tai-khoan")
    expect(getSafeRedirect("https://evil.example")).toBe("/tai-khoan")
  })

  it("preserves safe next parameter between login and register routes", () => {
    expect(buildAuthHref("/dang-ky", "/dat-ve")).toBe("/dang-ky?next=%2Fdat-ve")
    expect(buildAuthHref("/dang-nhap", "/cua-hang")).toBe("/dang-nhap?next=%2Fcua-hang")
    expect(buildAuthHref("/dang-ky", null)).toBe("/dang-ky")
    expect(buildAuthHref("/dang-ky", "/tai-khoan")).toBe("/dang-ky")
    expect(buildAuthHref("/dang-ky", "//evil.example")).toBe("/dang-ky")
  })
})

describe("patron card helpers", () => {
  it("generates deterministic serial codes and barcodes", () => {
    expect(buildPatronSerial("")).toBe("SOTA-26-0804")
    expect(buildPatronSerial("|")).toBe("SOTA-26-0804")
    const s1 = buildPatronSerial("Alice|alice@example.com")
    const s2 = buildPatronSerial("Alice|alice@example.com")
    expect(s1).toMatch(/^SOTA-26-\d{4}$/)
    expect(s1).toBe(s2)

    const bars = buildBarcodePattern(s1)
    expect(bars).toHaveLength(24)
    expect(bars[0]?.x).toBe(0)
  })
})

