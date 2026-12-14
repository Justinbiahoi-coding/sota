import { afterEach, describe, expect, it, vi } from "vitest"
import { api } from "@/lib/api/client"

const getSessionMock = vi.fn().mockResolvedValue({
  data: { session: { access_token: "test-token" } },
})

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getSession: getSessionMock,
    },
  }),
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe("API client pagination params", () => {
  it("forwards limit and offset on museum products, ticket orders, and shop orders", async () => {
    const fetchMock = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ data: [], pagination: { limit: 50, offset: 0, total: 0 } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    )
    vi.stubGlobal("fetch", fetchMock)

    await api.museums.products("m-1", { limit: 100 })
    await api.ticketOrders.list({ limit: 50, offset: 25 })
    await api.shopOrders.list({ limit: 20 })
    await api.ticketOrders.list()

    const urls = fetchMock.mock.calls.map((call) => String(call[0]))
    expect(urls[0]).toMatch(/\/api\/v1\/museums\/m-1\/products\?limit=100$/)
    expect(urls[1]).toMatch(/\/api\/v1\/ticket-orders\?limit=50&offset=25$/)
    expect(urls[2]).toMatch(/\/api\/v1\/shop-orders\?limit=20$/)
    expect(urls[3]).toMatch(/\/api\/v1\/ticket-orders$/)
  })
})

