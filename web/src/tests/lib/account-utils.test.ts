import { resolveAdminAssetUrl } from "@/app/admin/admin-api"
import {
  canCancelOrder,
  canCancelTicket,
  ticketStatusBadgeClass,
  translateCancelError,
} from "@/lib/account-utils"
import { describe, expect, it } from "vitest"

describe("account cancellation & admin asset helpers", () => {
  it("checks ticket and order cancellation eligibility accurately", () => {
    expect(canCancelTicket({ id: "t1", status: "confirmed" })).toBe(true)
    expect(canCancelTicket({ id: "t1", status: "confirmed", demo: true })).toBe(false)
    expect(canCancelTicket({ id: "t1", status: "used" })).toBe(false)
    expect(canCancelTicket({ id: "t1", status: "cancelled" })).toBe(false)
    expect(canCancelTicket({ status: "confirmed" })).toBe(false)

    expect(canCancelOrder({ id: "o1", status: "confirmed" })).toBe(true)
    expect(canCancelOrder({ id: "o1", status: "confirmed", demo: true })).toBe(false)
    expect(canCancelOrder({ id: "o1", status: "confirmed", sandbox: true })).toBe(false)
    expect(canCancelOrder({ id: "o1", status: "shipped" })).toBe(false)
    expect(canCancelOrder({ id: "o1", status: "cancelled" })).toBe(false)
  })

  it("translates backend cancellation error codes cleanly", () => {
    expect(translateCancelError({ code: "visit_date_passed" }, "ticket")).toContain("đã qua")
    expect(translateCancelError({ code: "already_shipped" }, "order")).toContain("đang được giao")
    expect(translateCancelError({ code: "order_not_cancellable" }, "ticket")).toContain("Vé này")
    expect(translateCancelError({ code: "order_not_cancellable" }, "order")).toContain(
      "Đơn hàng này"
    )
    expect(translateCancelError(new Error("network"), "ticket")).toContain("Chưa thể hủy vé")
    expect(translateCancelError(null, "order")).toContain("Chưa thể hủy đơn hàng")
  })

  it("returns distinct badge styles per ticket status", () => {
    expect(ticketStatusBadgeClass("cancelled")).toContain("rose")
    expect(ticketStatusBadgeClass("used")).toContain("stone")
    expect(ticketStatusBadgeClass("pending")).toContain("amber")
    expect(ticketStatusBadgeClass("confirmed")).toContain("emerald")
  })

  it("resolves both absolute external media URLs and relative Supabase paths", () => {
    expect(
      resolveAdminAssetUrl(
        {
          storage_bucket: "museum-media",
          storage_path: "https://cdn.shopify.com/s/files/1/mug.jpg",
        },
        "https://proj.supabase.co"
      )
    ).toBe("https://cdn.shopify.com/s/files/1/mug.jpg")

    expect(
      resolveAdminAssetUrl(
        {
          storage_bucket: "museum-media",
          storage_path: "m1/souvenir/p1/hero image.webp",
        },
        "https://proj.supabase.co/"
      )
    ).toBe(
      "https://proj.supabase.co/storage/v1/object/public/museum-media/m1/souvenir/p1/hero%20image.webp"
    )
  })
})
