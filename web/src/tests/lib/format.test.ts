import { describe, it, expect } from "vitest"

// Kiểm tra định dạng giá tiền — logic dùng khắp shop và đặt vé
function formatPrice(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency }).format(cents / 100)
}

describe("formatPrice", () => {
  it("formats cents to currency string", () => {
    expect(formatPrice(10000)).toContain("100")
  })

  it("handles zero", () => {
    expect(formatPrice(0)).toContain("0")
  })

  it("rounds correctly", () => {
    expect(formatPrice(9999)).toContain("99")
  })
})
