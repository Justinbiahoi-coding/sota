import { api } from "@/lib/api/client"
import { afterEach, describe, expect, it, vi } from "vitest"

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
        })
      )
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

it("requests the VNPay Sandbox link for the authenticated order", async () => {
  const paymentUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
  const fetchMock = vi
    .fn()
    .mockResolvedValue(
      new Response(JSON.stringify({ data: { payment_url: paymentUrl } }), { status: 200 })
    )
  vi.stubGlobal("fetch", fetchMock)

  await expect(api.shopOrders.vnpayLink("order-1")).resolves.toEqual({
    data: { payment_url: paymentUrl },
  })
  expect(fetchMock).toHaveBeenCalledWith(
    expect.stringMatching(/\/api\/v1\/shop-orders\/order-1\/vnpay-link$/),
    expect.objectContaining({
      headers: expect.objectContaining({ Authorization: "Bearer test-token" }),
    })
  )
})
