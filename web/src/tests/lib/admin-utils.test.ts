import {
  buildOverviewChartSeries,
  buildReportDailyChartSeries,
  buildTicketTypeBreakdown,
  filterAndPaginateProducts,
  formatVietnamDateTime,
  formatVietnamTimeHHmm,
  getAdminOrderStatusLabel,
  getOverviewDateRange,
  getVietnamDateKey,
  isStaleOrderError,
  normalizeAdminStats,
  translateAdminError,
} from "@/app/admin/admin-utils"
import type { AdminItem } from "@/lib/mock-data"
import { describe, expect, it } from "vitest"

describe("admin-utils date and chart calculations in Asia/Ho_Chi_Minh", () => {
  it("computes Vietnam calendar dates across UTC midnight boundaries", () => {
    // 2026-12-16T18:00:00Z = 2026-12-17 01:00 in Asia/Ho_Chi_Minh (UTC+7)
    const now = new Date("2026-12-16T18:00:00.000Z")
    expect(getVietnamDateKey(0, now)).toBe("2026-12-17")
    expect(getVietnamDateKey(-29, now)).toBe("2026-11-18")
    expect(formatVietnamTimeHHmm(now)).toBe("01:00")
    expect(formatVietnamDateTime("2026-12-16T18:05:00.000Z")).toBe("17/12/2026 01:05")
  })

  it("computes today's Vietnam date and the 12-calendar-month range", () => {
    const marchMid = new Date("2026-03-15T04:00:00.000Z") // 11:00 VN
    expect(getOverviewDateRange("day", marchMid)).toEqual({
      from: "2026-03-15",
      to: "2026-03-15",
    })
    expect(getOverviewDateRange("month", marchMid)).toEqual({
      from: "2025-04-01",
      to: "2026-03-15",
    })
  })

  it("builds 24 hourly bars and zero-fills missing hours", () => {
    const bars = buildOverviewChartSeries(
      "day",
      {
        daily: [],
        hourly: [
          { hour: 0, tickets_sold: 4, ticket_revenue: 240000 },
          { hour: 23, tickets_sold: 7, ticket_revenue: 420000 },
        ],
      },
      "2026-12-16"
    )
    expect(bars).toHaveLength(24)
    expect(bars[0]).toMatchObject({ label: "00:00", tickets: 4, revenue: 240000 })
    expect(bars[1]).toMatchObject({ label: "01:00", tickets: 0, revenue: 0 })
    expect(bars[23]).toMatchObject({ label: "23:00", tickets: 7, revenue: 420000 })
  })

  it("aggregates daily data into 12 calendar months and zero-fills empty months", () => {
    const bars = buildOverviewChartSeries(
      "month",
      {
        hourly: [],
        daily: [
          { date: "2025-04-02", tickets_sold: 2, ticket_revenue: 120000 },
          { date: "2025-04-20", tickets_sold: 3, ticket_revenue: 180000 },
          { date: "2026-03-01", tickets_sold: 10, ticket_revenue: 600000 },
        ],
      },
      "2026-03-15"
    )
    expect(bars).toHaveLength(12)
    expect(bars[0]).toMatchObject({ key: "2025-04", tickets: 5, revenue: 300000 })
    expect(bars[1]).toMatchObject({ key: "2025-05", tickets: 0, revenue: 0 })
    expect(bars[11]).toMatchObject({ key: "2026-03", tickets: 10, revenue: 600000 })
  })
})

describe("admin-utils stats normalization, error mapping, and product filtering", () => {
  it("normalizes Express stats payloads wrapped in data or unwrapped", () => {
    const wrapped = normalizeAdminStats({
      data: {
        summary: {
          tickets_sold: 15,
          ticket_revenue: "900000.00",
          pending_shop_orders: 3,
        },
        daily: [{ date: "2026-12-16", tickets_sold: 15, ticket_revenue: "900000.00" }],
      },
    })
    expect(wrapped.summary).toEqual({
      tickets_sold: 15,
      ticket_revenue: 900000,
      pending_shop_orders: 3,
    })
    expect(wrapped.daily).toEqual([
      { date: "2026-12-16", tickets_sold: 15, ticket_revenue: 900000 },
    ])
  })

  it("filters products across full catalog before paginating", () => {
    const makeProduct = (id: string, name: string, code: string, stock: string): AdminItem => ({
      id,
      kind: "product",
      museum: "m1",
      name,
      status: "published",
      fields: { code, price: "50000", stock, description: "" },
      links: [],
    })

    const products = Array.from({ length: 25 }, (_, i) =>
      makeProduct(`p-${i}`, `Sản phẩm ${i}`, `SKU-${i}`, i === 24 ? "0" : "5")
    )
    products.push(makeProduct("p-special", "Bưu thiếp đặc biệt", "POST-99", "0"))

    const searchResult = filterAndPaginateProducts(products, "post-99", false, 2, 10)
    expect(searchResult.total).toBe(1)
    expect(searchResult.page).toBe(1)
    expect(searchResult.items.map((x) => x.id)).toEqual(["p-special"])

    const outOfStock = filterAndPaginateProducts(products, "", true, 1, 10)
    expect(outOfStock.total).toBe(2)
    expect(outOfStock.items.map((x) => x.id)).toEqual(["p-24", "p-special"])
  })

  it("translates redeem, duplicate_sku, and stale order errors clearly", () => {
    expect(translateAdminError({ code: "already_used" }, "redeem")).toContain("đã được sử dụng")
    expect(translateAdminError({ code: "wrong_visit_date" }, "redeem")).toContain(
      "sai ngày tham quan"
    )
    expect(translateAdminError({ code: "duplicate_sku" }, "product")).toContain("SKU")
    expect(translateAdminError({ code: "invalid_transition" }, "order")).toContain("đã thay đổi")

    expect(isStaleOrderError({ status: 409, code: "conflict" })).toBe(true)
    expect(isStaleOrderError({ status: 400, code: "invalid_transition" })).toBe(true)
    expect(isStaleOrderError({ status: 500, code: "server_error" })).toBe(false)

    expect(getAdminOrderStatusLabel("confirmed", "shop")).toBe("Chờ giao")
    expect(getAdminOrderStatusLabel("confirmed", "ticket")).toBe("Đã xác nhận")
  })

  it("builds zero-filled report daily revenue bars and computes ticket type revenue breakdown", () => {
    const dailyBars = buildReportDailyChartSeries("2026-12-01", "2026-12-03", [
      { date: "2026-12-01", revenue: "120000" },
      { date: "2026-12-03", revenue: "60000" },
    ])
    expect(dailyBars).toEqual([
      { key: "2026-12-01", label: "01/12", fullLabel: "01/12/2026", revenue: 120000 },
      { key: "2026-12-02", label: "02/12", fullLabel: "02/12/2026", revenue: 0 },
      { key: "2026-12-03", label: "03/12", fullLabel: "03/12/2026", revenue: 60000 },
    ])

    const serverBreakdown = buildTicketTypeBreakdown(
      [
        { id: "t-1", name: "Vé thường", quantity: 3, revenue: "180000" },
        { id: "t-2", name: "Vé sinh viên", quantity: 2, revenue: "60000" },
      ],
      []
    )
    expect(serverBreakdown).toEqual([
      { id: "t-1", name: "Vé thường", quantity: 3, revenue: 180000 },
      { id: "t-2", name: "Vé sinh viên", quantity: 2, revenue: 60000 },
    ])

    const rowFallbackBreakdown = buildTicketTypeBreakdown(
      [
        { id: "t-1", name: "Vé thường", quantity: 3 },
        { id: "t-2", name: "Vé sinh viên", quantity: 2 },
      ],
      [
        { ticket_type_name: "Vé thường", quantity: 2, line_total: "120000" },
        { ticket_type_name: "Vé thường", quantity: 1, line_total: "60000" },
        { ticket_type_name: "Vé sinh viên", quantity: 2, line_total: "60000" },
      ]
    )
    expect(rowFallbackBreakdown).toEqual([
      { id: "t-1", name: "Vé thường", quantity: 3, revenue: 180000 },
      { id: "t-2", name: "Vé sinh viên", quantity: 2, revenue: 60000 },
    ])
  })
})
