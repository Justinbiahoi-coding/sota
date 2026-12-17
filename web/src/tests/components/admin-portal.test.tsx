import AdminPortalPage from "@/app/admin/page"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const getSessionMock = vi.fn()
const refreshSessionMock = vi.fn()
const signInWithPasswordMock = vi.fn()
const signOutMock = vi.fn()
const onAuthStateChangeMock = vi.fn().mockReturnValue({
  data: { subscription: { unsubscribe: vi.fn() } },
})

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string
    children: ReactNode
    className?: string
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getSession: getSessionMock,
      refreshSession: refreshSessionMock,
      signInWithPassword: signInWithPasswordMock,
      signOut: signOutMock,
      onAuthStateChange: onAuthStateChangeMock,
    },
  }),
}))

function jsonResponse(body: unknown, status = 200) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

const museum1 = {
  id: "m-1",
  name: "Bảo tàng Lịch sử Tự nhiên",
  slug: "tu-nhien",
  description: "Mô tả bảo tàng 1",
  address: "66 Nguyễn Thái Học",
  city: "Hà Nội",
  cover_image_path: null,
  status: "published",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
}

const museum2 = {
  ...museum1,
  id: "m-2",
  name: "Bảo tàng Hàng không",
  slug: "hang-khong",
  city: "TP.HCM",
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:3000")
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co")
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key")
  getSessionMock.mockResolvedValue({
    data: { session: { access_token: "token-1" } },
    error: null,
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe("AdminPortalPage Page 0 & Page 1 (Access, Picker, Overview)", () => {
  it("shows museum picker for multi-museum super_admin without preloading business APIs", async () => {
    const urls: string[] = []
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        urls.push(url)
        if (url.endsWith("/api/v1/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "u-1",
                display_name: "Super",
                phone: null,
                roles: ["super_admin"],
                managed_museums: [],
              },
            })
          )
        }
        if (url.includes("/api/v1/admin/museums?")) {
          return Promise.resolve(
            jsonResponse({
              data: [museum1, museum2],
              pagination: { limit: 100, offset: 0, total: 2 },
            })
          )
        }
        if (url.includes("/api/v1/admin/museums/m-1/stats")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                summary: { tickets_sold: 12, ticket_revenue: "720000.00", pending_shop_orders: 3 },
                daily: [{ date: "2026-12-16", tickets_sold: 12, ticket_revenue: "720000.00" }],
              },
            })
          )
        }
        throw new Error(`Unexpected URL ${url}`)
      })
    )

    render(<AdminPortalPage />)

    expect(
      await screen.findByRole("heading", { name: "Chọn bảo tàng quản lý" })
    ).toBeInTheDocument()
    expect(urls.every((u) => u.endsWith("/me") || u.includes("/admin/museums"))).toBe(true)

    const chooseButtons = screen.getAllByRole("button", { name: /Chọn bảo tàng/ })
    fireEvent.click(chooseButtons[0])

    expect(await screen.findByRole("heading", { name: "Tổng quan" })).toBeInTheDocument()
    expect(await screen.findByText("720.000 ₫")).toBeInTheDocument()
  })

  it("shows distinct states for normal_user, unassigned admin_user, and museum list connection errors", async () => {
    // 1) normal_user
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          data: {
            id: "u-norm",
            display_name: "Khách",
            phone: null,
            roles: ["normal_user"],
            managed_museums: [],
          },
        })
      )
    )
    const { unmount } = render(<AdminPortalPage />)
    expect(await screen.findByText("Tài khoản thiếu quyền quản trị")).toBeInTheDocument()
    unmount()

    // 2) unassigned admin_user
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        if (url.endsWith("/api/v1/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "u-adm",
                display_name: "Admin",
                phone: null,
                roles: ["admin_user"],
                managed_museums: [],
              },
            })
          )
        }
        return Promise.resolve(
          jsonResponse({ data: [], pagination: { limit: 100, offset: 0, total: 0 } })
        )
      })
    )
    const view2 = render(<AdminPortalPage />)
    expect(await screen.findByText("Admin chưa được phân công bảo tàng")).toBeInTheDocument()
    view2.unmount()

    // 3) connection error on museum list keeps session and shows Thử lại
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        if (url.endsWith("/api/v1/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "u-adm2",
                display_name: "Admin",
                phone: null,
                roles: ["admin_user"],
                managed_museums: [{ museum_id: "m-1", status: "active" }],
              },
            })
          )
        }
        return Promise.reject(new Error("Network down"))
      })
    )
    render(<AdminPortalPage />)
    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByLabelText("Mật khẩu")).not.toBeInTheDocument()
  })

  it("renders Overview KPIs, 24-hour & 12-month charts, keeps timestamp on retry failure, and opens pending orders", async () => {
    let failNextStats = false
    const statsCalls: string[] = []
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        if (url.endsWith("/api/v1/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "u-1",
                display_name: "Admin 1",
                phone: null,
                roles: ["admin_user"],
                managed_museums: [{ museum_id: "m-1", status: "active" }],
              },
            })
          )
        }
        if (url.includes("/api/v1/admin/museums?")) {
          return Promise.resolve(
            jsonResponse({ data: [museum1], pagination: { limit: 100, offset: 0, total: 1 } })
          )
        }
        if (url.includes("/api/v1/admin/museums/m-1/stats")) {
          statsCalls.push(url)
          if (failNextStats) {
            return Promise.resolve(
              jsonResponse(
                { error: { code: "server_error", message: "Lỗi máy chủ thống kê" } },
                500
              )
            )
          }
          return Promise.resolve(
            jsonResponse({
              data: {
                summary: { tickets_sold: 25, ticket_revenue: "1500000.00", pending_shop_orders: 4 },
                daily: [{ date: "2026-12-16", tickets_sold: 25, ticket_revenue: "1500000.00" }],
                hourly: [{ hour: 9, tickets_sold: 25, ticket_revenue: "1500000.00" }],
              },
            })
          )
        }
        if (url.includes("/api/v1/admin/museums/m-1/shop-orders")) {
          return Promise.resolve(
            jsonResponse({ data: [], pagination: { limit: 20, offset: 0, total: 0 } })
          )
        }
        throw new Error(`Unexpected URL ${url}`)
      })
    )

    render(<AdminPortalPage />)

    expect(await screen.findByText("1.500.000 ₫")).toBeInTheDocument()
    // Hero block repeating museum address must not appear on Tổng quan
    expect(screen.queryByText("66 Nguyễn Thái Học")).not.toBeInTheDocument()
    expect(screen.getByText(/Cập nhật lúc \d{2}:\d{2}/)).toBeInTheDocument()
    const chartSection = screen.getByRole("region", { name: "Biểu đồ vé đã bán" })
    expect(within(chartSection).getAllByRole("button")).toHaveLength(24)
    expect(
      within(chartSection).getByRole("button", { name: "09:00 – 09:59: 25 vé" })
    ).toBeInTheDocument()
    const dayQuery = new URL(statsCalls[0]).searchParams
    expect(dayQuery.get("from")).toBe(dayQuery.get("to"))

    // Switch to Theo tháng -> 12 bars
    fireEvent.click(screen.getByRole("button", { name: "Theo tháng" }))
    await waitFor(() => {
      const updatedChart = screen.getByRole("region", { name: "Biểu đồ vé đã bán" })
      expect(within(updatedChart).getAllByRole("button")).toHaveLength(12)
    })

    // Trigger error on Áp dụng -> keeps previous data + timestamp and shows Thử lại
    failNextStats = true
    fireEvent.click(screen.getByRole("button", { name: "Áp dụng" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Lỗi máy chủ thống kê")
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.getByText("1.500.000 ₫")).toBeInTheDocument()
    expect(screen.getByText(/Cập nhật lúc \d{2}:\d{2}/)).toBeInTheDocument()

    // Click pending shop orders card -> opens Đơn hàng filtered to confirmed ("Chờ giao")
    fireEvent.click(screen.getByRole("button", { name: /Đơn lưu niệm chờ giao/i }))
    expect(await screen.findByRole("heading", { name: "Đơn hàng" })).toBeInTheDocument()
    expect(screen.getByLabelText("Trạng thái đơn hàng")).toHaveValue("confirmed")
  })
})

describe("AdminPortalPage reports", () => {
  it("switches report types, displays shipping separately, and reapplies the selected period", async () => {
    const reports: URL[] = []
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string) => {
        const url = new URL(input)
        if (url.pathname === "/api/v1/me") {
          return jsonResponse({
            data: { id: "u-1", display_name: "Admin", roles: ["super_admin"], managed_museums: [] },
          })
        }
        if (url.pathname === "/api/v1/admin/museums") {
          return jsonResponse({ data: [museum1], pagination: { limit: 100, offset: 0, total: 1 } })
        }
        if (url.pathname.endsWith("/stats")) {
          return jsonResponse({
            data: {
              summary: { tickets_sold: 2, ticket_revenue: "100000", pending_shop_orders: 1 },
              daily: [],
            },
          })
        }
        if (url.pathname.endsWith("/stats/report")) {
          reports.push(url)
          const kind = url.searchParams.get("kind")
          const period = {
            kind,
            from: url.searchParams.get("from"),
            to: url.searchParams.get("to"),
            limit: 20,
            offset: 0,
            total: 1,
            daily: [],
          }
          return jsonResponse({
            data:
              kind === "ticket"
                ? {
                    ...period,
                    tickets_sold: 2,
                    revenue: "100000",
                    by_type: [{ id: "t-1", name: "Vé thường", quantity: 2 }],
                    rows: [
                      {
                        id: "line-1",
                        order_id: "ticket-order-1",
                        created_at: "2026-12-02T01:15:00Z",
                        ticket_type_name: "Vé thường",
                        quantity: 2,
                        line_total: "100000",
                      },
                    ],
                  }
                : {
                    ...period,
                    revenue: "200000",
                    missing_delivery_date: 1,
                    rows: [
                      {
                        id: "shop-1",
                        completed_at: "2026-12-02T01:15:00Z",
                        subtotal: "200000",
                        shipping_fee: "30000",
                      },
                    ],
                  },
          })
        }
        throw new Error(`Unexpected URL ${input}`)
      })
    )

    render(<AdminPortalPage />)
    fireEvent.click(await screen.findByRole("button", { name: "Thống kê" }))
    expect(await screen.findByRole("heading", { name: "Số vé bán theo loại" })).toBeInTheDocument()
    expect(within(screen.getByRole("table")).getByText("Vé thường")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Doanh thu lưu niệm" }))
    expect(await screen.findByText(/Thiếu ngày giao/)).toBeInTheDocument()
    expect(within(screen.getByRole("table")).getByText("30.000 ₫")).toBeInTheDocument()
    expect(screen.queryByText("230.000 ₫")).not.toBeInTheDocument()
    expect(screen.getAllByText("200.000 ₫")).toHaveLength(2)
    fireEvent.change(screen.getByLabelText("Từ ngày"), { target: { value: "2026-12-01" } })
    fireEvent.change(screen.getByLabelText("Đến ngày"), { target: { value: "2026-12-02" } })
    fireEvent.click(screen.getByRole("button", { name: "Áp dụng" }))
    await waitFor(() => {
      expect(reports.at(-1)?.searchParams.get("from")).toBe("2026-12-01")
      expect(reports.at(-1)?.searchParams.get("to")).toBe("2026-12-02")
      expect(reports.at(-1)?.searchParams.get("kind")).toBe("shop")
    })
  })

  it("renders ticket daily column bar chart and both pie charts comparing ticket types by count and revenue", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string) => {
        const url = new URL(input)
        if (url.pathname === "/api/v1/me") {
          return jsonResponse({
            data: { id: "u-1", display_name: "Admin", roles: ["super_admin"], managed_museums: [] },
          })
        }
        if (url.pathname === "/api/v1/admin/museums") {
          return jsonResponse({ data: [museum1], pagination: { limit: 100, offset: 0, total: 1 } })
        }
        if (url.pathname.endsWith("/stats")) {
          return jsonResponse({
            data: {
              summary: { tickets_sold: 0, ticket_revenue: "0", pending_shop_orders: 0 },
              daily: [],
            },
          })
        }
        if (url.pathname.endsWith("/stats/report")) {
          return jsonResponse({
            data: {
              kind: "ticket",
              from: "2026-12-01",
              to: "2026-12-03",
              limit: 20,
              offset: 0,
              total: 2,
              tickets_sold: 5,
              revenue: "240000",
              daily: [
                { date: "2026-12-01", revenue: "180000" },
                { date: "2026-12-03", revenue: "60000" },
              ],
              by_type: [
                { id: "t-1", name: "Vé thường", quantity: 3 },
                { id: "t-2", name: "Vé sinh viên", quantity: 2 },
              ],
              rows: [
                {
                  id: "line-1",
                  order_id: "o-1",
                  created_at: "2026-12-01T02:00:00Z",
                  ticket_type_name: "Vé thường",
                  quantity: 3,
                  line_total: "180000",
                },
                {
                  id: "line-2",
                  order_id: "o-2",
                  created_at: "2026-12-03T02:00:00Z",
                  ticket_type_name: "Vé sinh viên",
                  quantity: 2,
                  line_total: "60000",
                },
              ],
            },
          })
        }
        throw new Error(`Unexpected URL ${input}`)
      })
    )

    render(<AdminPortalPage />)
    fireEvent.click(await screen.findByRole("button", { name: "Thống kê" }))

    const barChart = await screen.findByRole("region", { name: "Biểu đồ doanh thu vé theo ngày" })
    expect(within(barChart).getAllByRole("button")).toHaveLength(3)
    expect(
      within(barChart).getByRole("button", { name: /01\/12\/2026: 180\.000/ })
    ).toBeInTheDocument()

    const qtyPie = screen.getByRole("region", { name: "Biểu đồ tròn so sánh số lượng loại vé" })
    expect(within(qtyPie).getByRole("heading", { name: "Số vé bán theo loại" })).toBeInTheDocument()
    expect(within(qtyPie).getByText(/3 vé/)).toBeInTheDocument()
    expect(within(qtyPie).getByText(/60%/)).toBeInTheDocument()
    expect(within(qtyPie).getByText(/2 vé/)).toBeInTheDocument()
    expect(within(qtyPie).getByText(/40%/)).toBeInTheDocument()

    const revPie = screen.getByRole("region", {
      name: "Biểu đồ tròn so sánh doanh thu giữa các loại vé",
    })
    expect(
      within(revPie).getByRole("heading", { name: "Doanh thu theo loại vé" })
    ).toBeInTheDocument()
    expect(within(revPie).getByText(/180\.000 ₫/)).toBeInTheDocument()
    expect(within(revPie).getByText(/75%/)).toBeInTheDocument()
    expect(within(revPie).getByText(/60\.000 ₫/)).toBeInTheDocument()
    expect(within(revPie).getByText(/25%/)).toBeInTheDocument()

    // Clicking a slice/legend highlights its breakdown summary
    fireEvent.click(within(revPie).getByRole("button", { name: /Vé sinh viên/ }))
    expect(within(revPie).getByText("Vé sinh viên:")).toBeInTheDocument()
  })
})

describe("AdminPortalPage Pages 3, 4, 5, 6, 7, 8 workflows", () => {
  it("supports Artifact (no Smithsonian), Ticket Types availability split, and Souvenir table + duplicate_sku + legacy SKU", async () => {
    const patchCalls: Array<{ url: string; body: Record<string, unknown> }> = []
    let products = [
      {
        id: "prod-1",
        museum_id: "m-1",
        name: "Bưu thiếp cổ",
        description: null,
        sku: "SKU-001",
        price: "45000.00",
        currency: "VND",
        stock_quantity: 5,
        status: "published",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
      {
        id: "prod-legacy",
        museum_id: "m-1",
        name: "Sổ tay cũ",
        description: null,
        sku: null,
        price: "80000.00",
        currency: "VND",
        stock_quantity: 0,
        status: "published",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    ]

    let ticket = {
      id: "tt-1",
      museum_id: "m-1",
      name: "Vé tiêu chuẩn",
      description: "Vé vào cửa",
      price: "60000.00",
      currency: "VND",
      is_available: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    }

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (url.endsWith("/api/v1/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "u-1",
                display_name: "Admin",
                phone: null,
                roles: ["admin_user"],
                managed_museums: [{ museum_id: "m-1", status: "active" }],
              },
            })
          )
        }
        if (url.includes("/api/v1/admin/museums?")) {
          return Promise.resolve(
            jsonResponse({ data: [museum1], pagination: { limit: 100, offset: 0, total: 1 } })
          )
        }
        if (url.includes("/stats")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                summary: { tickets_sold: 0, ticket_revenue: "0", pending_shop_orders: 0 },
                daily: [],
              },
            })
          )
        }
        if (url.includes("/artifacts")) {
          return Promise.resolve(
            jsonResponse({ data: [], pagination: { limit: 100, offset: 0, total: 0 } })
          )
        }
        if (url.includes("/ticket-types") && (!init?.method || init.method === "GET")) {
          return Promise.resolve(
            jsonResponse({ data: [ticket], pagination: { limit: 100, offset: 0, total: 1 } })
          )
        }
        if (url.endsWith("/api/v1/admin/ticket-types/tt-1") && init?.method === "PATCH") {
          const body = JSON.parse(String(init.body)) as Record<string, unknown>
          patchCalls.push({ url, body })
          ticket = { ...ticket, ...body }
          return Promise.resolve(jsonResponse({ data: ticket }))
        }
        if (
          url.includes("/admin/museums/m-1/products") &&
          (!init?.method || init.method === "GET")
        ) {
          return Promise.resolve(
            jsonResponse({
              data: products,
              pagination: { limit: 100, offset: 0, total: products.length },
            })
          )
        }
        if (url.endsWith("/admin/museums/m-1/products") && init?.method === "POST") {
          const body = JSON.parse(String(init.body)) as {
            sku?: string
            name: string
            price: string
            stock_quantity: number
          }
          if (body.sku === "SKU-001") {
            return Promise.resolve(
              jsonResponse({ error: { code: "duplicate_sku", message: "Duplicate SKU" } }, 409)
            )
          }
          const created = {
            id: "prod-new",
            museum_id: "m-1",
            name: body.name,
            description: null,
            sku: body.sku ?? null,
            price: body.price,
            currency: "VND",
            stock_quantity: body.stock_quantity,
            status: "published",
            created_at: "2026-01-01T00:00:00Z",
            updated_at: "2026-01-01T00:00:00Z",
          }
          products = [created, ...products]
          return Promise.resolve(jsonResponse({ data: created }, 201))
        }
        if (url.endsWith("/admin/products/prod-legacy") && init?.method === "PATCH") {
          const body = JSON.parse(String(init.body)) as {
            name: string
            stock_quantity: number
            sku: string | null
          }
          products = products.map((p) => (p.id === "prod-legacy" ? { ...p, ...body } : p))
          return Promise.resolve(
            jsonResponse({ data: products.find((p) => p.id === "prod-legacy") })
          )
        }
        throw new Error(`Unexpected URL ${url}`)
      })
    )

    render(<AdminPortalPage />)
    await screen.findByRole("heading", { name: "Tổng quan" })

    // Page 3: Hiện vật — no Smithsonian button, manual add works
    fireEvent.click(screen.getByRole("button", { name: "Hiện vật" }))
    await screen.findByRole("heading", { name: "Hiện vật" })
    expect(screen.queryByRole("button", { name: /Smithsonian/i })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Thêm hiện vật" }))
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }))

    // Page 4: Loại vé — Ngừng bán confirmation & edit without overwriting availability
    fireEvent.click(screen.getByRole("button", { name: "Loại vé" }))
    await screen.findByText("Vé tiêu chuẩn")
    fireEvent.click(screen.getByRole("button", { name: "Ngừng bán" }))
    expect(screen.getByRole("dialog")).toHaveTextContent("Vé tiêu chuẩn")
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận ngừng bán" }))

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Mở bán lại" })).toBeInTheDocument()
    })
    expect(patchCalls[0].body).toEqual({ is_available: false })

    // Edit info should NOT have status select and should NOT send is_available
    fireEvent.click(screen.getByRole("button", { name: "Chỉnh sửa" }))
    const editDialog = screen.getByRole("dialog")
    expect(within(editDialog).queryByLabelText("Trạng thái")).not.toBeInTheDocument()
    fireEvent.change(within(editDialog).getByLabelText("Giá (VND)"), { target: { value: "70000" } })
    fireEvent.click(within(editDialog).getByRole("button", { name: "Lưu" }))
    await waitFor(() => {
      expect(patchCalls[1].body).toEqual({
        name: "Vé tiêu chuẩn",
        description: "Vé vào cửa",
        price: "70000",
      })
    })

    // Page 6: Lưu niệm — table columns, out-of-stock filter, duplicate_sku error, legacy edit
    fireEvent.click(screen.getByRole("button", { name: "Lưu niệm" }))
    const table = await screen.findByRole("table")
    expect(within(table).getByText("Sản phẩm")).toBeInTheDocument()
    expect(within(table).getByText("SKU")).toBeInTheDocument()
    expect(within(table).getByText("Giá bán")).toBeInTheDocument()
    expect(within(table).getByText("Tồn kho")).toBeInTheDocument()
    expect(within(table).getByText("Trạng thái")).toBeInTheDocument()
    expect(within(table).getByText("Thao tác")).toBeInTheDocument()

    // Filter Hết hàng -> shows only Sổ tay cũ (stock 0)
    fireEvent.click(screen.getByLabelText("Hết hàng"))
    expect(screen.getByText("Sổ tay cũ")).toBeInTheDocument()
    expect(screen.queryByText("Bưu thiếp cổ")).not.toBeInTheDocument()

    // Edit legacy record without SKU -> saves cleanly
    fireEvent.click(screen.getByRole("button", { name: "Chỉnh sửa" }))
    const legacyDialog = screen.getByRole("dialog")
    fireEvent.change(within(legacyDialog).getByLabelText("Tồn kho"), { target: { value: "3" } })
    fireEvent.click(within(legacyDialog).getByRole("button", { name: "Lưu" }))
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    // Create product with duplicate SKU -> shows error under SKU input & preserves entered values
    fireEvent.click(screen.getByRole("button", { name: "Thêm sản phẩm" }))
    const createDialog = screen.getByRole("dialog")
    fireEvent.change(within(createDialog).getByLabelText("Tên"), {
      target: { value: "Móc khóa mới" },
    })
    fireEvent.change(within(createDialog).getByLabelText(/Mã danh mục \(SKU\)/), {
      target: { value: "SKU-001" },
    })
    fireEvent.click(within(createDialog).getByRole("button", { name: "Lưu" }))

    const skuInput = await within(createDialog).findByLabelText(/Mã danh mục \(SKU\)/)
    await waitFor(() => {
      expect(skuInput).toHaveAttribute("aria-invalid", "true")
    })
    expect(within(createDialog).getByLabelText("Tên")).toHaveValue("Móc khóa mới")
    expect(screen.getByText(/Mã SKU này đã tồn tại/)).toBeInTheDocument()
  })

  it("supports Gate date/redeem, Shop Orders lazy detail & error isolation, and Media Library filters", async () => {
    const fetchedUrls: string[] = []
    let shopOrders = [
      {
        id: "shp-1",
        user_id: "c-1",
        museum_id: "m-1",
        status: "confirmed",
        payment_status: "paid",
        subtotal: "90000.00",
        shipping_fee: "30000.00",
        total_amount: "120000.00",
        currency: "VND",
        shipping_name: "Nguyễn Văn A",
        shipping_phone: "0901234567",
        shipping_address: "123 Lê Lợi",
        shipping_city: "Hà Nội",
        created_at: "2026-12-16T02:30:00.000Z",
        updated_at: "2026-12-16T02:30:00.000Z",
      },
    ]

    let failShopOrders = true

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        fetchedUrls.push(url)
        if (url.endsWith("/api/v1/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "u-1",
                display_name: "Admin",
                phone: null,
                roles: ["admin_user"],
                managed_museums: [{ museum_id: "m-1", status: "active" }],
              },
            })
          )
        }
        if (url.includes("/api/v1/admin/museums?")) {
          return Promise.resolve(
            jsonResponse({ data: [museum1], pagination: { limit: 100, offset: 0, total: 1 } })
          )
        }
        if (url.includes("/stats")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                summary: { tickets_sold: 0, ticket_revenue: "0", pending_shop_orders: 1 },
                daily: [],
              },
            })
          )
        }
        if (url.includes("/admin/museums/m-1/shop-orders")) {
          if (failShopOrders) {
            return Promise.resolve(
              jsonResponse({ error: { code: "err", message: "Lỗi tải đơn lưu niệm" } }, 500)
            )
          }
          const parsed = new URL(url)
          const status = parsed.searchParams.get("status")
          const data = status ? shopOrders.filter((o) => o.status === status) : shopOrders
          return Promise.resolve(
            jsonResponse({ data, pagination: { limit: 20, offset: 0, total: data.length } })
          )
        }
        if (url.endsWith("/api/v1/shop-orders/shp-1")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                order: shopOrders[0],
                items: [
                  {
                    id: "oi-1",
                    order_id: "shp-1",
                    product_id: "prod-1",
                    product_name: "Bưu thiếp",
                    unit_price: "45000.00",
                    quantity: 2,
                    line_total: "90000.00",
                    created_at: "2026-12-16T02:30:00.000Z",
                    updated_at: "2026-12-16T02:30:00.000Z",
                  },
                ],
                invoice: { invoice_number: "SHP-1001" },
              },
            })
          )
        }
        if (
          url.endsWith("/api/v1/admin/shop-orders/shp-1/fulfillment") &&
          init?.method === "PATCH"
        ) {
          shopOrders = [{ ...shopOrders[0], status: "shipped" }]
          return Promise.resolve(jsonResponse({ data: shopOrders[0] }))
        }
        if (url.includes("/admin/museums/m-1/ticket-orders")) {
          return Promise.resolve(
            jsonResponse({
              data: [
                {
                  id: "tkt-1",
                  user_id: "c-1",
                  museum_id: "m-1",
                  visit_date: "2026-12-16",
                  time_slot: "09:00-11:00",
                  status: "confirmed",
                  payment_status: "paid",
                  total_amount: "60000.00",
                  currency: "VND",
                  entry_code: "SOTA-777",
                  used_at: null,
                  created_at: "2026-12-15T08:15:00.000Z",
                  updated_at: "2026-12-15T08:15:00.000Z",
                },
              ],
              pagination: { limit: 20, offset: 0, total: 1 },
            })
          )
        }
        if (url.endsWith("/api/v1/admin/ticket-orders/redeem")) {
          const body = JSON.parse(String(init?.body ?? "{}")) as { entry_code: string }
          if (body.entry_code === "USED-1") {
            return Promise.resolve(
              jsonResponse({ error: { code: "already_used", message: "Already used" } }, 400)
            )
          }
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "tkt-1",
                entry_code: "SOTA-777",
                status: "used",
                used_at: "2026-12-16T04:00:00.000Z",
              },
            })
          )
        }
        if (url.includes("/admin/museums/m-1/artifacts")) {
          return Promise.resolve(
            jsonResponse({
              data: [
                {
                  id: "art-1",
                  museum_id: "m-1",
                  name: "Trống đồng Đông Sơn",
                  description: null,
                  period: "Đông Sơn",
                  inventory_code: "DS-1",
                  status: "draft",
                  created_at: "2026-01-01T00:00:00Z",
                  updated_at: "2026-01-01T00:00:00Z",
                },
              ],
              pagination: { limit: 100, offset: 0, total: 1 },
            })
          )
        }
        if (url.includes("/api/v1/admin/media")) {
          return Promise.resolve(
            jsonResponse({
              data: [
                {
                  id: "m-asset-1",
                  museum_id: "m-1",
                  entity_type: "artifact",
                  entity_id: "art-1",
                  media_type: "image",
                  storage_bucket: "museum-media",
                  storage_path: "m-1/artifact/art-1/drum.webp",
                  mime_type: "image/webp",
                  sort_order: 0,
                  is_primary: true,
                  entity_name: "Trống đồng Đông Sơn",
                  created_at: "2026-01-01T00:00:00Z",
                  updated_at: "2026-01-01T00:00:00Z",
                },
              ],
              pagination: { limit: 24, offset: 0, total: 1 },
            })
          )
        }
        throw new Error(`Unexpected URL ${url}`)
      })
    )

    render(<AdminPortalPage />)
    await screen.findByRole("heading", { name: "Tổng quan" })

    // Shop Orders error must NOT prevent opening Soát vé!
    fireEvent.click(screen.getByRole("button", { name: "Đơn hàng" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Lỗi tải đơn lưu niệm")

    fireEvent.click(screen.getByRole("button", { name: "Soát vé" }))
    expect(await screen.findByText("SOTA-777")).toBeInTheDocument()
    expect(screen.getByText(/15\/12\/2026 15:15/)).toBeInTheDocument()

    // Redeem modal: wrong code error then success
    fireEvent.click(screen.getByRole("button", { name: "Nhập mã vé" }))
    const redeemDialog = screen.getByRole("dialog")
    fireEvent.change(within(redeemDialog).getByLabelText("Mã vào cửa"), {
      target: { value: "USED-1" },
    })
    fireEvent.click(within(redeemDialog).getByRole("button", { name: "Xác nhận vào cửa" }))
    expect(await within(redeemDialog).findByRole("alert")).toHaveTextContent("đã được sử dụng")

    fireEvent.change(within(redeemDialog).getByLabelText("Mã vào cửa"), {
      target: { value: "SOTA-777" },
    })
    fireEvent.click(within(redeemDialog).getByRole("button", { name: "Xác nhận vào cửa" }))
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
    const ticketCard = screen.getByText("SOTA-777").closest("article")!
    expect(within(ticketCard).getByText("Đã sử dụng")).toBeInTheDocument()
    expect(within(ticketCard).getByText(/Đã soát lúc:/)).toBeInTheDocument()

    // Gate date filter + Hôm nay button
    const dateInput = screen.getByLabelText("Ngày tham quan") as HTMLInputElement
    const todayDate = dateInput.value
    fireEvent.change(dateInput, { target: { value: "2026-12-20" } })
    await waitFor(() => {
      expect(fetchedUrls.some((u) => u.includes("visit_date=2026-12-20"))).toBe(true)
    })
    fireEvent.click(screen.getByRole("button", { name: "Hôm nay" }))
    expect(dateInput.value).toBe(todayDate)

    // Shop Orders recovers and loads lazy detail only on Chi tiết click
    failShopOrders = false
    fireEvent.click(screen.getByRole("button", { name: "Đơn hàng" }))
    expect(await screen.findByText("shp-1")).toBeInTheDocument()
    expect(fetchedUrls.some((u) => u.endsWith("/api/v1/shop-orders/shp-1"))).toBe(false)

    fireEvent.click(screen.getByRole("button", { name: "Chi tiết" }))
    const orderDialog = await screen.findByRole("dialog")
    expect(fetchedUrls.some((u) => u.endsWith("/api/v1/shop-orders/shp-1"))).toBe(true)
    expect(within(orderDialog).getByText(/SHP-1001/)).toBeInTheDocument()

    // Shipped order leaves the Chờ giao (confirmed) filtered list
    fireEvent.click(within(orderDialog).getByRole("button", { name: /Chuyển sang Đang giao/ }))
    await waitFor(() => {
      expect(screen.queryByText("shp-1")).not.toBeInTheDocument()
    })

    // Artifact detail -> open Media Library filtered by artifact
    fireEvent.click(screen.getByRole("button", { name: "Hiện vật" }))
    expect(await screen.findByText("Trống đồng Đông Sơn")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Chi tiết" }))
    const artDialog = await screen.findByRole("dialog")
    fireEvent.click(within(artDialog).getByRole("button", { name: /Xem thư viện media/ }))

    expect(await screen.findByRole("heading", { name: "Thư viện media" })).toBeInTheDocument()
    expect(screen.getByText("drum.webp")).toBeInTheDocument()
    expect(screen.getByText("Đối tượng: Trống đồng Đông Sơn")).toBeInTheDocument()

    // Switching media filter clears object filter and sends new entity_type
    const mediaFilters = screen.getByRole("group", { name: "Lọc theo loại đối tượng" })
    fireEvent.click(within(mediaFilters).getByRole("button", { name: "Lưu niệm" }))
    await waitFor(() => {
      expect(
        fetchedUrls.some(
          (u) =>
            u.includes("/api/v1/admin/media?") &&
            u.includes("entity_type=souvenir") &&
            !u.includes("entity_id=")
        )
      ).toBe(true)
    })
  })

  it("requires confirmation showing order code and stock restoration when cancelling a shop order", async () => {
    const cancelCalls: string[] = []
    let shopOrders = [
      {
        id: "shp-2",
        user_id: "c-1",
        museum_id: "m-1",
        status: "confirmed",
        payment_status: "paid",
        subtotal: "90000.00",
        shipping_fee: "30000.00",
        total_amount: "120000.00",
        currency: "VND",
        shipping_name: "Trần Thị B",
        shipping_phone: "0909999999",
        shipping_address: "45 Hai Bà Trưng",
        shipping_city: "Hà Nội",
        created_at: "2026-12-16T02:30:00.000Z",
        updated_at: "2026-12-16T02:30:00.000Z",
      },
    ]

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (url.endsWith("/api/v1/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "u-1",
                display_name: "Admin",
                phone: null,
                roles: ["admin_user"],
                managed_museums: [{ museum_id: "m-1", status: "active" }],
              },
            })
          )
        }
        if (url.includes("/api/v1/admin/museums?")) {
          return Promise.resolve(
            jsonResponse({ data: [museum1], pagination: { limit: 100, offset: 0, total: 1 } })
          )
        }
        if (url.includes("/stats")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                summary: { tickets_sold: 0, ticket_revenue: "0", pending_shop_orders: 1 },
                daily: [],
              },
            })
          )
        }
        if (url.includes("/admin/museums/m-1/shop-orders")) {
          const status = new URL(url).searchParams.get("status")
          const data = status ? shopOrders.filter((o) => o.status === status) : shopOrders
          return Promise.resolve(
            jsonResponse({ data, pagination: { limit: 20, offset: 0, total: data.length } })
          )
        }
        if (url.endsWith("/api/v1/shop-orders/shp-2")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                order: shopOrders[0],
                items: [
                  {
                    id: "oi-2",
                    order_id: "shp-2",
                    product_id: "prod-1",
                    product_name: "Bưu thiếp",
                    unit_price: "45000.00",
                    quantity: 2,
                    line_total: "90000.00",
                    created_at: "2026-12-16T02:30:00.000Z",
                    updated_at: "2026-12-16T02:30:00.000Z",
                  },
                ],
                invoice: { invoice_number: "SHP-2002" },
              },
            })
          )
        }
        if (url.endsWith("/api/v1/shop-orders/shp-2/cancel") && init?.method === "POST") {
          cancelCalls.push(url)
          shopOrders = [{ ...shopOrders[0], status: "cancelled" }]
          return Promise.resolve(jsonResponse(undefined, 204))
        }
        throw new Error(`Unexpected URL ${url}`)
      })
    )

    render(<AdminPortalPage />)
    await screen.findByRole("heading", { name: "Tổng quan" })

    fireEvent.click(screen.getByRole("button", { name: "Đơn hàng" }))
    expect(await screen.findByText("shp-2")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Chi tiết" }))
    const dialog = await screen.findByRole("dialog")
    fireEvent.click(within(dialog).getByRole("button", { name: "Hủy đơn" }))

    expect(within(dialog).getByText(/Xác nhận hủy đơn shp-2 \(SHP-2002\)/)).toBeInTheDocument()
    expect(within(dialog).getByText(/hoàn tồn kho/)).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole("button", { name: "Xác nhận hủy đơn" }))
    await waitFor(() => {
      expect(cancelCalls).toHaveLength(1)
    })
    await waitFor(() => {
      expect(screen.queryByText("shp-2")).not.toBeInTheDocument()
    })
  })
})
