import { createClient } from "@/lib/supabase/client"
import type { ApiError, ApiResponse, PaginatedResponse } from "./types"

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"

async function getToken(): Promise<string | null> {
  const { data } = await createClient().auth.getSession()
  return data.session?.access_token ?? null
}

export async function request<T>(path: string, init: RequestInit = {}, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  }

  if (auth) {
    const token = await getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${BASE}/api/v1${path}`, { ...init, headers })
  if (res.status === 204) return undefined as T
  const json = await res.json()

  if (!res.ok) {
    const err = json as ApiError
    throw new ApiClientError(err.error.code, err.error.message, res.status, err.error.details)
  }

  return json as T
}

export class ApiClientError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message)
    this.name = "ApiClientError"
  }
}

type PaginationParams = { limit?: number; offset?: number }

function paginationQuery(params?: PaginationParams): string {
  const q = new URLSearchParams()
  if (params?.limit) q.set("limit", String(params.limit))
  if (params?.offset) q.set("offset", String(params.offset))
  return q.size ? `?${q}` : ""
}

// ── Public catalog ────────────────────────────────────────────────────────────

export const api = {
  museums: {
    list: (params?: PaginationParams) =>
      request<PaginatedResponse<import("./types").Museum>>(`/museums${paginationQuery(params)}`),
    get: (slug: string) => request<ApiResponse<import("./types").MuseumDetail>>(`/museums/${slug}`),
    artifacts: (museumId: string, params?: PaginationParams) =>
      request<PaginatedResponse<import("./types").Artifact>>(
        `/museums/${museumId}/artifacts${paginationQuery(params)}`
      ),
    products: (museumId: string, params?: PaginationParams) =>
      request<PaginatedResponse<import("./types").SouvenirProduct>>(
        `/museums/${museumId}/products${paginationQuery(params)}`
      ),
    ticketTypes: (museumId: string) =>
      request<PaginatedResponse<import("./types").TicketType>>(`/museums/${museumId}/ticket-types`),
  },

  artifacts: {
    get: (id: string) => request<ApiResponse<import("./types").Artifact>>(`/artifacts/${id}`),
  },

  products: {
    get: (id: string) => request<ApiResponse<import("./types").SouvenirProduct>>(`/products/${id}`),
  },

  media: (entityType: "artifact" | "souvenir", entityId: string) =>
    request<PaginatedResponse<import("./types").MediaAsset>>(
      `/media?entity_type=${entityType}&entity_id=${entityId}`
    ),

  // ── Authenticated ──────────────────────────────────────────────────────────

  me: {
    get: () => request<ApiResponse<import("./types").UserProfile>>("/me", {}, true),
    update: (body: { display_name?: string; phone?: string }) =>
      request<ApiResponse<import("./types").UserProfile>>(
        "/me",
        {
          method: "PATCH",
          body: JSON.stringify(body),
        },
        true
      ),
  },

  carts: {
    list: () => request<ApiResponse<import("./types").Cart[]>>("/carts", {}, true),
    create: (museumId: string) =>
      request<ApiResponse<import("./types").Cart>>(
        "/carts",
        {
          method: "POST",
          body: JSON.stringify({ museum_id: museumId }),
        },
        true
      ),
    abandon: (cartId: string) =>
      request<ApiResponse<import("./types").Cart>>(
        `/carts/${cartId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: "abandoned" }),
        },
        true
      ),
    delete: (cartId: string) => request<void>(`/carts/${cartId}`, { method: "DELETE" }, true),
    addItem: (cartId: string, productId: string, quantity: number) =>
      request<ApiResponse<import("./types").CartItem>>(
        `/carts/${cartId}/items`,
        {
          method: "POST",
          body: JSON.stringify({ product_id: productId, quantity }),
        },
        true
      ),
    updateItem: (cartId: string, itemId: string, quantity: number) =>
      request<ApiResponse<import("./types").CartItem>>(
        `/carts/${cartId}/items/${itemId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ quantity }),
        },
        true
      ),
    removeItem: (cartId: string, itemId: string) =>
      request<void>(`/carts/${cartId}/items/${itemId}`, { method: "DELETE" }, true),
    checkout: (cartId: string, shipping: import("./types").CheckoutRequest) =>
      request<
        ApiResponse<{
          order: import("./types").ShopOrder
          invoice: { invoice_number: string }
        }>
      >(
        `/carts/${cartId}/checkout`,
        {
          method: "POST",
          body: JSON.stringify(shipping),
        },
        true
      ),
    startVnpay: (
      cartId: string,
      shipping: import("./types").CheckoutRequest,
      expectedTotal: string
    ) =>
      request<ApiResponse<{ order_id: string; payment_url: string }>>(
        `/carts/${cartId}/vnpay-checkout`,
        {
          method: "POST",
          body: JSON.stringify({ ...shipping, expected_total: expectedTotal }),
        },
        true
      ),
  },

  ticketOrders: {
    list: (params?: PaginationParams) =>
      request<PaginatedResponse<import("./types").TicketOrder>>(
        `/ticket-orders${paginationQuery(params)}`,
        {},
        true
      ),
    get: (id: string) =>
      request<ApiResponse<import("./types").TicketOrder>>(`/ticket-orders/${id}`, {}, true),
    create: (body: import("./types").TicketOrderRequest) =>
      request<
        ApiResponse<{
          order: import("./types").TicketOrder & { entry_code: string }
          invoice: { invoice_number: string }
        }>
      >(
        "/ticket-orders",
        {
          method: "POST",
          body: JSON.stringify(body),
        },
        true
      ),
    cancel: (id: string) => request<void>(`/ticket-orders/${id}/cancel`, { method: "POST" }, true),
  },

  shopOrders: {
    vnpayLink: (orderId: string) =>
      request<ApiResponse<{ payment_url: string }>>(`/shop-orders/${orderId}/vnpay-link`, {}, true),
    list: (params?: PaginationParams) =>
      request<PaginatedResponse<import("./types").ShopOrder>>(
        `/shop-orders${paginationQuery(params)}`,
        {},
        true
      ),
    get: (id: string) =>
      request<
        ApiResponse<{
          order: import("./types").ShopOrder
          items: import("./types").ShopOrderItem[]
          invoice: import("./types").ShopInvoice | null
        }>
      >(`/shop-orders/${id}`, {}, true),
    cancel: (id: string) => request<void>(`/shop-orders/${id}/cancel`, { method: "POST" }, true),
  },
}
