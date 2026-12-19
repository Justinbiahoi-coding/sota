import { AdminApiError, AdminBackendStore } from "@/app/admin/admin-api"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const getSessionMock = vi.fn()
const refreshSessionMock = vi.fn()
const signInWithPasswordMock = vi.fn()
const signOutMock = vi.fn()
const onAuthStateChangeMock = vi.fn().mockReturnValue({
  data: { subscription: { unsubscribe: vi.fn() } },
})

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

const museumA = {
  id: "m-1",
  name: "Bảo tàng Tự nhiên",
  slug: "tu-nhien",
  description: null,
  address: "Hà Nội",
  city: "Hà Nội",
  cover_image_path: null,
  status: "published",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
}

const museumB = {
  ...museumA,
  id: "m-2",
  name: "Bảo tàng Vũ trụ",
  slug: "vu-tru",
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
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe("AdminBackendStore Page 0 initialization and access separation", () => {
  it("loads only /me and /admin/museums on initialize and requires picker when managing >1 museum (including super_admin)", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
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
            data: [museumA, museumB],
            pagination: { limit: 100, offset: 0, total: 2 },
          })
        )
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    vi.stubGlobal("fetch", fetchMock)

    const store = new AdminBackendStore()
    await store.initialize()

    expect(store.ready).toBe(true)
    expect(store.role).toBe("super_admin")
    expect(store.museums()).toHaveLength(2)
    expect(store.selectedMuseum).toBe("")
    expect(fetchMock.mock.calls.map((c) => String(c[0]))).toEqual([
      "http://localhost:3000/api/v1/me",
      "http://localhost:3000/api/v1/admin/museums?limit=100&offset=0",
    ])
  })

  it("auto-selects when the user manages exactly one museum without preloading business endpoints", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.endsWith("/api/v1/me")) {
        return Promise.resolve(
          jsonResponse({
            data: {
              id: "u-2",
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
          jsonResponse({
            data: [museumA, museumB],
            pagination: { limit: 100, offset: 0, total: 2 },
          })
        )
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    vi.stubGlobal("fetch", fetchMock)

    const store = new AdminBackendStore()
    await store.initialize()

    expect(store.selectedMuseum).toBe("m-1")
    expect(store.museums().map((m) => m.id)).toEqual(["m-1"])
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it("keeps active session on museum list network failure so user can retry", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.endsWith("/api/v1/me")) {
        return Promise.resolve(
          jsonResponse({
            data: {
              id: "u-3",
              display_name: "Admin",
              phone: null,
              roles: ["admin_user"],
              managed_museums: [{ museum_id: "m-1", status: "active" }],
            },
          })
        )
      }
      return Promise.reject(new Error("Network error"))
    })
    vi.stubGlobal("fetch", fetchMock)

    const store = new AdminBackendStore()
    await store.initialize()

    expect(store.hasSession).toBe(true)
    expect(store.profile?.id).toBe("u-3")
    expect(store.museumsLoaded).toBe(false)
    expect(store.error).toContain("Không thể kết nối Express")
  })

  it("keeps distinct normal_user state without wiping profile when lacking admin roles", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        data: {
          id: "u-4",
          display_name: "Visitor",
          phone: null,
          roles: ["normal_user"],
          managed_museums: [],
        },
      })
    )
    vi.stubGlobal("fetch", fetchMock)

    const store = new AdminBackendStore()
    await store.initialize()

    expect(store.hasSession).toBe(true)
    expect(store.role).toBe("normal_user")
    expect(store.profile?.id).toBe("u-4")
    expect(store.selectedMuseum).toBe("")
  })
})

describe("AdminBackendStore museum switch races, auth denial, and domain mutations", () => {
  async function initTwoMuseums(fetchImpl: (url: string, init?: RequestInit) => Promise<Response>) {
    vi.stubGlobal("fetch", vi.fn(fetchImpl))
    const store = new AdminBackendStore()
    await store.initialize()
    return store
  }

  it("ignores in-flight responses from old museum after switching to a new museum", async () => {
    let resolveSlowA!: (res: Response) => void
    const slowPromiseA = new Promise<Response>((resolve) => {
      resolveSlowA = resolve
    })

    const store = await initTwoMuseums((url) => {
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
            data: [museumA, museumB],
            pagination: { limit: 100, offset: 0, total: 2 },
          })
        )
      }
      if (url.includes("/museums/m-1/stats")) {
        return slowPromiseA
      }
      if (url.includes("/museums/m-2/stats")) {
        return Promise.resolve(
          jsonResponse({
            data: {
              summary: { tickets_sold: 42, ticket_revenue: "2520000.00", pending_shop_orders: 5 },
              daily: [{ date: "2026-12-16", tickets_sold: 42, ticket_revenue: "2520000.00" }],
            },
          })
        )
      }
      throw new Error(`Unexpected URL ${url}`)
    })

    store.selectMuseum("m-1")
    const reqA = store.loadOverviewStats("m-1", "day")

    // Switch immediately before m-1 finishes
    store.selectMuseum("m-2")
    const reqB = store.loadOverviewStats("m-2", "day")

    // Resolve slow m-1 request with different numbers
    resolveSlowA(
      jsonResponse({
        data: {
          summary: { tickets_sold: 999, ticket_revenue: "9990000.00", pending_shop_orders: 99 },
          daily: [],
        },
      })
    )

    await Promise.all([reqA, reqB])

    expect(store.selectedMuseum).toBe("m-2")
    expect(store.overviewState.museumId).toBe("m-2")
    expect(store.overviewState.data?.summary.tickets_sold).toBe(42)
    expect(store.overviewState.data?.summary.pending_shop_orders).toBe(5)
  })

  it("separates ticket info editing from availability toggling via PATCH is_available", async () => {
    const calls: Array<{ url: string; method: string; body: Record<string, unknown> }> = []
    const ticketRow = {
      id: "tt-1",
      museum_id: "m-1",
      name: "Vé người lớn",
      description: "Vé chuẩn",
      price: "60000.00",
      currency: "VND",
      is_available: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    }

    const store = await initTwoMuseums((url, init) => {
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
          jsonResponse({ data: [museumA], pagination: { limit: 100, offset: 0, total: 1 } })
        )
      }
      if (url.includes("/admin/museums/m-1/ticket-types")) {
        return Promise.resolve(
          jsonResponse({ data: [ticketRow], pagination: { limit: 100, offset: 0, total: 1 } })
        )
      }
      if (url.endsWith("/api/v1/admin/ticket-types/tt-1")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>
        calls.push({ url, method: init?.method ?? "GET", body })
        return Promise.resolve(
          jsonResponse({
            data: {
              ...ticketRow,
              ...body,
            },
          })
        )
      }
      throw new Error(`Unexpected URL ${url}`)
    })

    await store.loadTicketTypes("m-1")
    await store.save("m-1", "ticket", "tt-1", "Vé tiêu chuẩn mới", "available", {
      price: "75000",
      description: "Cập nhật giá",
    })
    await store.setTicketAvailability("m-1", "tt-1", false)

    expect(calls[0]).toEqual({
      url: "http://localhost:3000/api/v1/admin/ticket-types/tt-1",
      method: "PATCH",
      body: { name: "Vé tiêu chuẩn mới", description: "Cập nhật giá", price: "75000" },
    })
    expect("is_available" in calls[0].body).toBe(false)
    expect(calls[1].body).toEqual({ is_available: false })
    expect(store.list("m-1", "ticket")[0].status).toBe("unavailable")
  })

  it("updates ticket row status & usedAt from redeem response and preserves session on wrong-museum 403", async () => {
    const store = await initTwoMuseums((url, init) => {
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
          jsonResponse({ data: [museumA], pagination: { limit: 100, offset: 0, total: 1 } })
        )
      }
      if (url.includes("/admin/museums/m-1/ticket-orders?")) {
        return Promise.resolve(
          jsonResponse({
            data: [
              {
                id: "to-1",
                user_id: "c-1",
                museum_id: "m-1",
                visit_date: "2026-12-16",
                time_slot: "09:00-11:00",
                status: "confirmed",
                payment_status: "paid",
                total_amount: "120000.00",
                currency: "VND",
                entry_code: "SOTA-111",
                used_at: null,
                created_at: "2026-12-15T10:00:00Z",
                updated_at: "2026-12-15T10:00:00Z",
              },
            ],
            pagination: { limit: 20, offset: 0, total: 1 },
          })
        )
      }
      if (url.endsWith("/api/v1/admin/ticket-orders/redeem")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as { entry_code: string }
        if (body.entry_code === "OTHER-MUSEUM") {
          return Promise.resolve(
            jsonResponse(
              { error: { code: "not_museum_admin", message: "Not admin of ticket's museum" } },
              403
            )
          )
        }
        return Promise.resolve(
          jsonResponse({
            data: {
              id: "to-1",
              entry_code: "SOTA-111",
              status: "used",
              used_at: "2026-12-16T03:30:00.000Z",
            },
          })
        )
      }
      throw new Error(`Unexpected URL ${url}`)
    })

    await store.loadTicketOrders("m-1", {
      visitDate: "2026-12-16",
      status: "",
      limit: 20,
      offset: 0,
    })

    // Entering a ticket code from another museum throws 403 but preserves current museum session!
    await expect(store.redeem("m-1", "OTHER-MUSEUM")).rejects.toBeInstanceOf(AdminApiError)
    expect(store.profile?.id).toBe("u-1")
    expect(store.selectedMuseum).toBe("m-1")

    // Valid redeem updates status and usedAt from Express response
    const res = await store.redeem("m-1", "SOTA-111")
    expect(res.status).toBe("used")
    expect(res.usedAt).toBe("2026-12-16T03:30:00.000Z")
    expect(store.gateOrdersState.rows[0].status).toBe("used")
    expect(store.gateOrdersState.rows[0].usedAt).toBe("2026-12-16T03:30:00.000Z")
  })

  it("queries paginated admin media and reads entity names without fetching the catalog", async () => {
    const requestedUrls: string[] = []
    const store = await initTwoMuseums((url) => {
      requestedUrls.push(url)
      if (url.endsWith("/api/v1/me")) {
        return Promise.resolve(
          jsonResponse({
            data: {
              id: "u-1",
              display_name: "Admin",
              phone: null,
              roles: ["super_admin"],
              managed_museums: [],
            },
          })
        )
      }
      if (url.includes("/api/v1/admin/museums?")) {
        return Promise.resolve(
          jsonResponse({ data: [museumA], pagination: { limit: 100, offset: 0, total: 1 } })
        )
      }
      if (url.includes("/api/v1/admin/media?")) {
        return Promise.resolve(
          jsonResponse({
            data: [
              {
                id: "med-1",
                museum_id: "m-1",
                entity_type: "artifact",
                entity_id: "art-9",
                entity_name: "Bình gốm nháp",
                media_type: "image",
                storage_bucket: "museum-media",
                storage_path: "m-1/artifact/art-9/photo.webp",
                mime_type: "image/webp",
                sort_order: 0,
                is_primary: true,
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

    await store.loadMedia("m-1", {
      entityType: "artifact",
      entityId: "art-9",
      limit: 24,
      offset: 0,
    })

    const mediaCall = requestedUrls.find((u) => u.includes("/api/v1/admin/media?"))
    expect(mediaCall).toContain("museum_id=m-1")
    expect(mediaCall).toContain("entity_type=artifact")
    expect(mediaCall).toContain("entity_id=art-9")
    expect(mediaCall).toContain("limit=24")
    expect(mediaCall).toContain("offset=0")
    expect(store.media("m-1")[0].entityName).toBe("Bình gốm nháp")
    expect(requestedUrls.some((url) => /\/(artifacts|products)\?/.test(url))).toBe(false)
  })

  it("aggregates full ticket type revenue across report pages when by_type omits revenue", async () => {
    const store = await initTwoMuseums((url) => {
      if (url.endsWith("/api/v1/me")) {
        return Promise.resolve(
          jsonResponse({
            data: {
              id: "u-1",
              display_name: "Admin",
              phone: null,
              roles: ["super_admin"],
              managed_museums: [],
            },
          })
        )
      }
      if (url.includes("/api/v1/admin/museums?")) {
        return Promise.resolve(
          jsonResponse({ data: [museumA], pagination: { limit: 100, offset: 0, total: 1 } })
        )
      }
      if (url.includes("/stats/report?")) {
        const parsed = new URL(url)
        const limit = Number(parsed.searchParams.get("limit"))
        if (limit === 20) {
          return Promise.resolve(
            jsonResponse({
              data: {
                kind: "ticket",
                from: "2026-12-01",
                to: "2026-12-02",
                limit: 20,
                offset: 0,
                total: 25,
                tickets_sold: 25,
                revenue: "1350000",
                daily: [{ date: "2026-12-01", revenue: "1350000" }],
                by_type: [
                  { id: "t-1", name: "Vé thường", quantity: 20 },
                  { id: "t-2", name: "Vé sinh viên", quantity: 5 },
                ],
                rows: Array.from({ length: 20 }, (_, i) => ({
                  id: `r-${i}`,
                  order_id: `o-${i}`,
                  created_at: "2026-12-01T02:00:00Z",
                  ticket_type_name: "Vé thường",
                  quantity: 1,
                  line_total: "60000",
                })),
              },
            })
          )
        }
        return Promise.resolve(
          jsonResponse({
            data: {
              kind: "ticket",
              from: "2026-12-01",
              to: "2026-12-02",
              limit: 100,
              offset: 0,
              total: 25,
              tickets_sold: 25,
              revenue: "1350000",
              daily: [{ date: "2026-12-01", revenue: "1350000" }],
              by_type: [
                { id: "t-1", name: "Vé thường", quantity: 20 },
                { id: "t-2", name: "Vé sinh viên", quantity: 5 },
              ],
              rows: [
                ...Array.from({ length: 20 }, (_, i) => ({
                  id: `r-${i}`,
                  order_id: `o-${i}`,
                  created_at: "2026-12-01T02:00:00Z",
                  ticket_type_name: "Vé thường",
                  quantity: 1,
                  line_total: "60000",
                })),
                ...Array.from({ length: 5 }, (_, i) => ({
                  id: `r-${20 + i}`,
                  order_id: `o-${20 + i}`,
                  created_at: "2026-12-01T03:00:00Z",
                  ticket_type_name: "Vé sinh viên",
                  quantity: 1,
                  line_total: "30000",
                })),
              ],
            },
          })
        )
      }
      throw new Error(`Unexpected URL ${url}`)
    })

    await store.loadReportStats("m-1", "2026-12-01", "2026-12-02", "ticket", 0)
    expect(store.reportState.ticketTypeBreakdown).toEqual([
      { id: "t-1", name: "Vé thường", quantity: 20, revenue: 1200000 },
      { id: "t-2", name: "Vé sinh viên", quantity: 5, revenue: 150000 },
    ])
  })
})
