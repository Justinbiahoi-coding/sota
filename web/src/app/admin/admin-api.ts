import type {
  AdminMuseumReport,
  AdminReportKind,
  ApiResponse,
  Artifact,
  MediaAsset,
  MediaEntityType,
  Museum,
  PaginatedResponse,
  ShopOrder,
  SouvenirProduct,
  TicketOrder,
  TicketType,
  UserProfile,
} from "@/lib/api/types"
import type {
  AdminAsset,
  AdminFields,
  AdminItem,
  AdminKind,
  AdminOrder,
  AdminRole,
} from "@/lib/mock-data"
import { createClient } from "@/lib/supabase/client"
import {
  type NormalizedAdminStats,
  type OverviewPeriodMode,
  type TicketTypeBreakdownSlice,
  buildTicketTypeBreakdown,
  getOverviewDateRange,
  getVietnamDateKey,
  isStaleOrderError,
  normalizeAdminStats,
} from "./admin-utils"

export class AdminApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message)
    this.name = "AdminApiError"
  }
}

export class AdminRequestAbortedError extends Error {
  constructor() {
    super("Yêu cầu đã bị hủy.")
    this.name = "AdminRequestAbortedError"
  }
}

export type ConnectedOrder = AdminOrder & {
  total: string
  createdAt: string
  detailLoaded?: boolean
  lines: Array<{ id: string; name: string; quantity: number; price: string; total: string }>
  invoiceNumber?: string
  shipping?: string
}

export type ConnectedMediaAsset = AdminAsset & {
  entityType: MediaEntityType
  entityName?: string
  mediaType: "image" | "video"
}

export interface ScreenListState<T> {
  museumId: string
  items: T[]
  loading: boolean
  error: string
  loaded: boolean
}

export interface OverviewScreenState {
  museumId: string
  mode: OverviewPeriodMode
  from: string
  to: string
  loading: boolean
  error: string
  data: NormalizedAdminStats | null
  lastUpdatedAt: Date | null
}

export interface ReportScreenState {
  museumId: string
  from: string
  to: string
  loading: boolean
  error: string
  data: AdminMuseumReport | null
  ticketTypeBreakdown: TicketTypeBreakdownSlice[]
}

export interface GateOrdersState {
  museumId: string
  visitDate: string
  status: string
  limit: number
  offset: number
  total: number
  rows: ConnectedOrder[]
  loading: boolean
  error: string
}

export interface ShopOrdersState {
  museumId: string
  status: string
  limit: number
  offset: number
  total: number
  rows: ConnectedOrder[]
  loading: boolean
  error: string
}

export interface MediaLibraryState {
  museumId: string
  entityType: "" | MediaEntityType
  entityId: string
  limit: number
  offset: number
  total: number
  assets: ConnectedMediaAsset[]
  loading: boolean
  error: string
}

type CatalogRow = Museum | Artifact | SouvenirProduct | TicketType
const resources = {
  museum: "museums",
  artifact: "artifacts",
  product: "products",
  ticket: "ticket-types",
} as const

function catalogItem(kind: Exclude<AdminKind, "exhibit">, row: CatalogRow): AdminItem {
  const fields: AdminFields = { description: row.description ?? "" }
  if (kind === "museum") {
    const m = row as Museum
    Object.assign(fields, { slug: m.slug, city: m.city ?? "", address: m.address ?? "" })
  } else if (kind === "artifact") {
    const a = row as Artifact
    Object.assign(fields, { code: a.inventory_code ?? "", period: a.period ?? "" })
  } else if (kind === "product") {
    const p = row as SouvenirProduct
    Object.assign(fields, {
      code: p.sku ?? "",
      price: String(p.price),
      stock: String(p.stock_quantity),
    })
  } else {
    fields.price = String((row as TicketType).price)
  }
  return {
    id: row.id,
    kind,
    museum: "museum_id" in row ? row.museum_id : row.id,
    name: row.name,
    fields,
    links: [],
    status: "is_available" in row ? (row.is_available ? "available" : "unavailable") : row.status,
  }
}

export function resolveAdminAssetUrl(
  asset: Pick<MediaAsset, "storage_bucket" | "storage_path">,
  supabaseUrl?: string
): string {
  if (asset.storage_path.startsWith("http://") || asset.storage_path.startsWith("https://")) {
    return asset.storage_path
  }
  const base = (supabaseUrl ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "")
  const path = asset.storage_path.split("/").map(encodeURIComponent).join("/")
  return `${base}/storage/v1/object/public/${encodeURIComponent(asset.storage_bucket)}/${path}`
}

function emptyListState<T>(): ScreenListState<T> {
  return { museumId: "", items: [], loading: false, error: "", loaded: false }
}

function emptyOverviewState(): OverviewScreenState {
  return {
    museumId: "",
    mode: "day",
    from: "",
    to: "",
    loading: false,
    error: "",
    data: null,
    lastUpdatedAt: null,
  }
}

function emptyReportState(): ReportScreenState {
  return {
    museumId: "",
    from: "",
    to: "",
    loading: false,
    error: "",
    data: null,
    ticketTypeBreakdown: [],
  }
}

function emptyGateState(): GateOrdersState {
  return {
    museumId: "",
    visitDate: "",
    status: "",
    limit: 20,
    offset: 0,
    total: 0,
    rows: [],
    loading: false,
    error: "",
  }
}

function emptyShopOrdersState(): ShopOrdersState {
  return {
    museumId: "",
    status: "confirmed",
    limit: 20,
    offset: 0,
    total: 0,
    rows: [],
    loading: false,
    error: "",
  }
}

function emptyMediaState(): MediaLibraryState {
  return {
    museumId: "",
    entityType: "",
    entityId: "",
    limit: 24,
    offset: 0,
    total: 0,
    assets: [],
    loading: false,
    error: "",
  }
}

export class AdminBackendStore {
  role: AdminRole = "anon"
  hasSession = false
  profile: UserProfile | null = null
  museumsList: AdminItem[] = []
  museumsLoaded = false
  selectedMuseum = ""
  ready = false
  loading = false
  saving = false
  error = ""

  overviewState: OverviewScreenState = emptyOverviewState()
  reportState: ReportScreenState = emptyReportState()
  artifactsState: ScreenListState<AdminItem> = emptyListState()
  ticketsState: ScreenListState<AdminItem> = emptyListState()
  productsState: ScreenListState<AdminItem> = emptyListState()
  gateOrdersState: GateOrdersState = emptyGateState()
  shopOrdersState: ShopOrdersState = emptyShopOrdersState()
  mediaState: MediaLibraryState = emptyMediaState()

  private overviewCache = new Map<
    string,
    { data: NormalizedAdminStats; updatedAt: Date; from: string; to: string }
  >()
  private reportTypeRevenueCache = new Map<string, TicketTypeBreakdownSlice[]>()
  private activeControllers = new Set<AbortController>()
  private screenRequests = new Map<string, AbortController>()
  private revision = 0
  private generation = 0
  private listeners = new Set<() => void>()
  private supabase = createClient()

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  snapshot = () => this.revision

  private publish() {
    this.revision++
    for (const listener of this.listeners) listener()
  }

  private abortAllReads() {
    for (const controller of this.activeControllers) {
      controller.abort()
    }
    this.activeControllers.clear()
    this.screenRequests.clear()
  }

  private beginScreenController(key: string): AbortController {
    const previous = this.screenRequests.get(key)
    if (previous) {
      previous.abort()
      this.activeControllers.delete(previous)
    }
    const controller = new AbortController()
    this.screenRequests.set(key, controller)
    this.activeControllers.add(controller)
    return controller
  }

  private finishScreenController(key: string, controller: AbortController) {
    this.activeControllers.delete(controller)
    if (this.screenRequests.get(key) === controller) {
      this.screenRequests.delete(key)
    }
  }

  private resetScopedData() {
    this.overviewState = emptyOverviewState()
    this.reportState = emptyReportState()
    this.artifactsState = emptyListState()
    this.ticketsState = emptyListState()
    this.productsState = emptyListState()
    this.gateOrdersState = emptyGateState()
    this.shopOrdersState = emptyShopOrdersState()
    this.mediaState = emptyMediaState()
    this.overviewCache.clear()
    this.reportTypeRevenueCache.clear()
  }

  private clearSession() {
    this.abortAllReads()
    this.hasSession = false
    this.profile = null
    this.role = "anon"
    this.museumsList = []
    this.museumsLoaded = false
    this.selectedMuseum = ""
    this.resetScopedData()
  }

  private deny(status: number, message?: string) {
    this.generation++
    this.clearSession()
    this.error =
      status === 401
        ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
        : message || "Quyền truy cập đã thay đổi. Vui lòng tải lại quyền quản lý."
    this.publish()
  }

  private isPermittedMuseum(profile: UserProfile, museumId: string): boolean {
    if (profile.roles.includes("super_admin")) return true
    if (!profile.roles.includes("admin_user")) return false
    return profile.managed_museums.some(
      (link) => link.museum_id === museumId && link.status === "active"
    )
  }

  private async handleForbidden(museumScope?: string, message?: string) {
    const generation = this.generation
    try {
      const { data: profile } = await this.request<ApiResponse<UserProfile>>("/me", {
        skipForbiddenHandling: true,
      })
      if (generation !== this.generation) return
      const isSuper = profile.roles.includes("super_admin")
      const isAdmin = profile.roles.includes("admin_user")
      this.profile = profile
      this.role = isSuper ? "super_admin" : isAdmin ? "admin_user" : "normal_user"

      if (!isSuper && !isAdmin) {
        this.generation++
        this.abortAllReads()
        this.museumsList = []
        this.selectedMuseum = ""
        this.resetScopedData()
        this.error = "Tài khoản này không còn quyền quản trị."
        this.publish()
        return
      }

      this.museumsList = this.museumsList.filter((m) => this.isPermittedMuseum(profile, m.id))
      if (museumScope && !this.isPermittedMuseum(profile, museumScope)) {
        this.generation++
        this.abortAllReads()
        this.resetScopedData()
        if (this.selectedMuseum === museumScope) {
          this.selectedMuseum = this.museumsList.length === 1 ? this.museumsList[0].id : ""
        }
        this.error =
          message || "Quyền quản lý bảo tàng đã bị thu hồi. Dữ liệu thuộc phạm vi này đã được xóa."
        this.publish()
        return
      }
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 401) return
      this.deny(403, message)
    }
  }

  private async request<T>(
    path: string,
    init: RequestInit & { skipForbiddenHandling?: boolean; museumScope?: string } = {}
  ): Promise<T> {
    const generation = this.generation
    const { skipForbiddenHandling, museumScope, ...fetchInit } = init
    const base = process.env.NEXT_PUBLIC_API_URL
    if (!base) throw new Error("Chưa cấu hình địa chỉ Express cho trang quản trị.")

    const { data, error } = await this.supabase.auth.getSession()
    if (error) {
      this.deny(401)
      throw new AdminApiError(401, "invalid_session", "Không xác thực được phiên đăng nhập.")
    }
    let token = data.session?.access_token
    if (!token) {
      this.deny(401)
      throw new AdminApiError(401, "unauthenticated", "Vui lòng đăng nhập.")
    }

    const send = () => {
      const headers = new Headers(fetchInit.headers)
      headers.set("Authorization", `Bearer ${token}`)
      if (fetchInit.body && !(fetchInit.body instanceof FormData)) {
        headers.set("Content-Type", "application/json")
      }
      return fetch(`${base.replace(/\/$/, "")}/api/v1${path}`, {
        ...fetchInit,
        headers,
        cache: "no-store",
      })
    }

    let response: Response
    try {
      response = await send()
      if (response.status === 401) {
        const refreshed = await this.supabase.auth.refreshSession()
        token = refreshed.data.session?.access_token
        if (refreshed.error || !token) {
          this.deny(401)
          throw new AdminApiError(401, "session_expired", "Phiên đăng nhập đã hết hạn.")
        }
        response = await send()
      }
    } catch (err) {
      if (err instanceof AdminApiError) throw err
      if (fetchInit.signal?.aborted || (err instanceof DOMException && err.name === "AbortError")) {
        throw new AdminRequestAbortedError()
      }
      throw new Error("Không thể kết nối Express. Kiểm tra dịch vụ backend và cấu hình CORS.")
    }

    if (fetchInit.signal?.aborted || generation !== this.generation) {
      throw new AdminRequestAbortedError()
    }

    const text = await response.text()
    if (fetchInit.signal?.aborted || generation !== this.generation) {
      throw new AdminRequestAbortedError()
    }

    let payload: { error?: { code?: string; message?: string } } & Record<string, unknown> = {}
    if (text) {
      try {
        payload = JSON.parse(text)
      } catch {
        if (response.ok) {
          throw new Error("Express trả về dữ liệu không hợp lệ. Kiểm tra địa chỉ backend.")
        }
      }
    }

    if (!response.ok) {
      const apiError = new AdminApiError(
        response.status,
        payload.error?.code ?? "request_failed",
        payload.error?.message ?? "Không thực hiện được yêu cầu."
      )
      if (apiError.status === 401) {
        this.deny(401)
      } else if (apiError.status === 403 && !skipForbiddenHandling) {
        await this.handleForbidden(museumScope, apiError.message)
      }
      throw apiError
    }

    return payload as T
  }

  private async all<T>(path: string, signal?: AbortSignal, museumScope?: string): Promise<T[]> {
    const rows: T[] = []
    let offset = 0
    while (true) {
      const sep = path.includes("?") ? "&" : "?"
      const result = await this.request<PaginatedResponse<T>>(
        `${path}${sep}limit=100&offset=${offset}`,
        { signal, museumScope }
      )
      rows.push(...result.data)
      offset += result.data.length
      if (offset >= result.pagination.total) return rows
      if (!result.data.length) throw new Error("Danh sách trả về thiếu dữ liệu. Vui lòng tải lại.")
    }
  }

  private mapOrder(
    o: TicketOrder | ShopOrder,
    kind: "ticket" | "shop",
    detailLoaded = false
  ): ConnectedOrder {
    const ticket = o as TicketOrder
    const shop = o as ShopOrder
    const ticketTypes = this.ticketsState.museumId === o.museum_id ? this.ticketsState.items : []
    const lines = (o.items ?? []).map((item) => ({
      id: item.id,
      name:
        "product_name" in item
          ? item.product_name
          : (ticketTypes.find((i) => i.id === item.ticket_type_id)?.name ?? "Loại vé"),
      quantity: item.quantity,
      price: String(item.unit_price),
      total: String(item.line_total),
    }))
    return {
      id: o.id,
      museum: o.museum_id,
      kind,
      createdAt: o.created_at,
      detailLoaded,
      date: getVietnamDateKey(0, new Date(o.created_at)),
      visit: ticket.visit_date ?? "",
      slot: ticket.time_slot ?? "",
      code: ticket.entry_code ?? "",
      status: o.status,
      paid: o.payment_status === "paid",
      qty: lines.reduce((n, i) => n + i.quantity, 0),
      price: 0,
      fee: Number(shop.shipping_fee ?? 0),
      product: "",
      label: lines.map((i) => i.name).join(", "),
      usedAt: ticket.used_at ?? undefined,
      total: String(o.total_amount),
      lines,
      invoiceNumber: o.invoice?.invoice_number,
      shipping:
        kind === "shop"
          ? [shop.shipping_name, shop.shipping_phone, shop.shipping_address, shop.shipping_city]
              .filter(Boolean)
              .join(" · ")
          : undefined,
    }
  }

  private mapMediaAsset(a: MediaAsset): ConnectedMediaAsset {
    const fileName = a.storage_path.split("/").pop()?.split("?")[0] ?? a.id
    return {
      id: a.id,
      museum: a.museum_id,
      target: a.entity_id,
      entityType: a.entity_type,
      entityName: a.entity_name ?? undefined,
      mediaType: a.media_type,
      name: fileName,
      primary: a.is_primary,
      sequence: a.sort_order,
      mime: a.mime_type || (a.media_type === "video" ? "video/mp4" : "image/jpeg"),
      url: resolveAdminAssetUrl(a),
    }
  }

  async initialize(options: { preserveSelected?: boolean } = {}) {
    if (this.saving) return
    const prevSelected = options.preserveSelected ? this.selectedMuseum : ""
    const generation = ++this.generation
    this.abortAllReads()
    this.loading = true
    this.error = ""
    this.publish()

    try {
      const { data, error } = await this.supabase.auth.getSession()
      if (error) throw error
      if (!data.session) {
        this.clearSession()
        return
      }
      this.hasSession = true

      const { data: profile } = await this.request<ApiResponse<UserProfile>>("/me", {
        skipForbiddenHandling: true,
      })
      if (generation !== this.generation) return

      const isSuper = profile.roles.includes("super_admin")
      const isAdminUser = profile.roles.includes("admin_user")
      this.profile = profile

      if (!isSuper && !isAdminUser) {
        this.role = "normal_user"
        this.museumsList = []
        this.museumsLoaded = true
        this.selectedMuseum = ""
        this.resetScopedData()
        return
      }

      this.role = isSuper ? "super_admin" : "admin_user"
      this.museumsLoaded = false
      const museums = await this.all<Museum>("/admin/museums")
      if (generation !== this.generation) return

      const permitted = museums.filter((m) => this.isPermittedMuseum(profile, m.id))
      this.museumsList = permitted.map((m) => catalogItem("museum", m))
      this.museumsLoaded = true

      if (permitted.length === 1) {
        const onlyId = permitted[0].id
        if (this.selectedMuseum !== onlyId) {
          this.resetScopedData()
        }
        this.selectedMuseum = onlyId
      } else if (permitted.length > 1) {
        if (prevSelected && permitted.some((m) => m.id === prevSelected)) {
          this.selectedMuseum = prevSelected
        } else {
          this.selectedMuseum = ""
          this.resetScopedData()
        }
      } else {
        this.selectedMuseum = ""
        this.resetScopedData()
      }
    } catch (err) {
      if (generation !== this.generation || err instanceof AdminRequestAbortedError) return
      if (err instanceof AdminApiError && (err.status === 401 || err.status === 403)) {
        this.clearSession()
        this.error = err.message
      } else {
        // Keep active Supabase session on transient network/backend errors so user can retry.
        this.error = err instanceof Error ? err.message : "Không tải được quyền quản trị."
      }
    } finally {
      if (generation === this.generation || !this.profile) {
        this.ready = true
        this.loading = false
        this.publish()
      }
    }
  }

  async revalidateAccess() {
    if (this.saving || this.loading || !this.hasSession) return
    const generation = this.generation
    try {
      const { data: profile } = await this.request<ApiResponse<UserProfile>>("/me", {
        skipForbiddenHandling: true,
      })
      if (generation !== this.generation) return

      const isSuper = profile.roles.includes("super_admin")
      const isAdminUser = profile.roles.includes("admin_user")
      this.profile = profile

      if (!isSuper && !isAdminUser) {
        this.abortAllReads()
        this.role = "normal_user"
        this.museumsList = []
        this.selectedMuseum = ""
        this.resetScopedData()
        this.error = "Quyền quản trị của tài khoản đã bị thu hồi."
        this.publish()
        return
      }

      this.role = isSuper ? "super_admin" : "admin_user"
      const prevMuseum = this.selectedMuseum
      this.museumsList = this.museumsList.filter((m) => this.isPermittedMuseum(profile, m.id))
      if (prevMuseum && !this.isPermittedMuseum(profile, prevMuseum)) {
        this.abortAllReads()
        this.resetScopedData()
        this.selectedMuseum = this.museumsList.length === 1 ? this.museumsList[0].id : ""
        this.error = "Quyền quản lý bảo tàng đang chọn đã thay đổi."
      }
      this.publish()
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 403) {
        this.deny(403)
      }
    }
  }

  selectMuseum(id: string) {
    if (this.saving) return
    this.guard(id)
    this.generation++
    this.abortAllReads()
    this.selectedMuseum = id
    this.error = ""
    this.resetScopedData()
    this.publish()
  }

  clearSelectedMuseum() {
    if (this.saving) return
    this.generation++
    this.abortAllReads()
    this.selectedMuseum = ""
    this.error = ""
    this.resetScopedData()
    this.publish()
  }

  museums() {
    return this.museumsList
  }

  list(museum: string, kind: AdminKind): AdminItem[] {
    if (kind === "museum") return this.museumsList
    if (kind === "artifact")
      return this.artifactsState.museumId === museum ? this.artifactsState.items : []
    if (kind === "ticket")
      return this.ticketsState.museumId === museum ? this.ticketsState.items : []
    if (kind === "product")
      return this.productsState.museumId === museum ? this.productsState.items : []
    return []
  }

  queue(museum: string): ConnectedOrder[] {
    const tickets = this.gateOrdersState.museumId === museum ? this.gateOrdersState.rows : []
    const shop = this.shopOrdersState.museumId === museum ? this.shopOrdersState.rows : []
    return [...tickets, ...shop]
  }

  media(museum: string): ConnectedMediaAsset[] {
    if (this.mediaState.museumId !== museum) return []
    return [...this.mediaState.assets].sort((a, b) => a.sequence - b.sequence)
  }

  resolveTargetName(museum: string, targetId: string, preferredName?: string | null): string {
    const suppliedName = preferredName?.trim()
    if (suppliedName) return suppliedName
    const artifact =
      this.artifactsState.museumId === museum
        ? this.artifactsState.items.find((x) => x.id === targetId)
        : undefined
    if (artifact) return artifact.name
    const product =
      this.productsState.museumId === museum
        ? this.productsState.items.find((x) => x.id === targetId)
        : undefined
    if (product) return product.name
    return targetId
  }

  // ── Page 1: Overview stats ──────────────────────────────────────────────────

  async loadOverviewStats(museum: string, mode: OverviewPeriodMode) {
    this.guard(museum)
    const generation = this.generation
    const controller = this.beginScreenController("overview")
    const range = getOverviewDateRange(mode)
    const cacheKey = `${museum}:${mode}`
    const previous = this.overviewCache.get(cacheKey)
    const cached = previous?.from === range.from && previous.to === range.to ? previous : undefined

    this.overviewState = {
      museumId: museum,
      mode,
      from: range.from,
      to: range.to,
      loading: true,
      error: "",
      data: cached ? cached.data : null,
      lastUpdatedAt: cached ? cached.updatedAt : null,
    }
    this.publish()

    try {
      const raw = await this.request<unknown>(
        `/admin/museums/${museum}/stats?from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`,
        { signal: controller.signal, museumScope: museum }
      )
      if (generation !== this.generation || this.selectedMuseum !== museum) return
      const normalized = normalizeAdminStats(raw)
      const now = new Date()
      this.overviewCache.set(cacheKey, {
        data: normalized,
        updatedAt: now,
        from: range.from,
        to: range.to,
      })
      this.overviewState = {
        museumId: museum,
        mode,
        from: range.from,
        to: range.to,
        loading: false,
        error: "",
        data: normalized,
        lastUpdatedAt: now,
      }
    } catch (err) {
      if (
        err instanceof AdminRequestAbortedError ||
        generation !== this.generation ||
        this.selectedMuseum !== museum
      ) {
        return
      }
      this.overviewState = {
        museumId: museum,
        mode,
        from: range.from,
        to: range.to,
        loading: false,
        error: err instanceof Error ? err.message : "Không tải được dữ liệu thống kê tổng quan.",
        data: cached?.data ?? null,
        lastUpdatedAt: cached?.updatedAt ?? null,
      }
    } finally {
      this.finishScreenController("overview", controller)
      if (generation === this.generation) this.publish()
    }
  }

  // ── Page 9: Report stats ────────────────────────────────────────────────────

  async loadReportStats(
    museum: string,
    from: string,
    to: string,
    kind: AdminReportKind,
    offset = 0
  ) {
    this.guard(museum)
    const controller = this.beginScreenController("report")
    if (!from || !to || from > to) {
      this.finishScreenController("report", controller)
      this.reportState = {
        museumId: museum,
        from,
        to,
        loading: false,
        error: "Khoảng ngày không hợp lệ. Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.",
        data: null,
        ticketTypeBreakdown: [],
      }
      this.publish()
      return
    }
    const generation = this.generation
    this.reportState = {
      museumId: museum,
      from,
      to,
      loading: true,
      error: "",
      data: null,
      ticketTypeBreakdown: [],
    }
    this.publish()

    try {
      const query = new URLSearchParams({ from, to, kind, limit: "20", offset: String(offset) })
      const { data } = await this.request<ApiResponse<AdminMuseumReport>>(
        `/admin/museums/${museum}/stats/report?${query}`,
        { signal: controller.signal, museumScope: museum }
      )
      if (generation !== this.generation || this.selectedMuseum !== museum) return

      let ticketTypeBreakdown: TicketTypeBreakdownSlice[] = []
      if (data.kind === "ticket") {
        const hasServerRevenue =
          data.by_type.length > 0 &&
          data.by_type.every((item) => item.revenue !== undefined && item.revenue !== null)

        if (hasServerRevenue || data.total <= data.rows.length) {
          ticketTypeBreakdown = buildTicketTypeBreakdown(data.by_type, data.rows)
        } else {
          const cacheKey = `${museum}:${from}:${to}`
          const cachedBreakdown = offset > 0 ? this.reportTypeRevenueCache.get(cacheKey) : undefined
          if (cachedBreakdown) {
            ticketTypeBreakdown = cachedBreakdown
          } else {
            try {
              const allRows: Extract<AdminMuseumReport, { kind: "ticket" }>["rows"] = []
              let nextOffset = 0
              while (nextOffset < data.total) {
                const pageQuery = new URLSearchParams({
                  from,
                  to,
                  kind: "ticket",
                  limit: "100",
                  offset: String(nextOffset),
                })
                const pageRes = await this.request<ApiResponse<AdminMuseumReport>>(
                  `/admin/museums/${museum}/stats/report?${pageQuery}`,
                  { signal: controller.signal, museumScope: museum }
                )
                if (generation !== this.generation || this.selectedMuseum !== museum) return
                if (pageRes.data.kind !== "ticket" || !pageRes.data.rows.length) break
                allRows.push(...pageRes.data.rows)
                nextOffset += pageRes.data.rows.length
              }
              ticketTypeBreakdown = buildTicketTypeBreakdown(data.by_type, allRows)
              this.reportTypeRevenueCache.set(cacheKey, ticketTypeBreakdown)
            } catch (aggErr) {
              if (aggErr instanceof AdminRequestAbortedError) throw aggErr
              ticketTypeBreakdown = buildTicketTypeBreakdown(data.by_type, data.rows)
            }
          }
        }
      }

      this.reportState = {
        museumId: museum,
        from,
        to,
        loading: false,
        error: "",
        data,
        ticketTypeBreakdown,
      }
    } catch (err) {
      if (
        err instanceof AdminRequestAbortedError ||
        generation !== this.generation ||
        this.selectedMuseum !== museum
      ) {
        return
      }
      this.reportState = {
        ...this.reportState,
        museumId: museum,
        from,
        to,
        loading: false,
        error:
          err instanceof AdminApiError && err.code === "shop_delivery_report_disabled"
            ? "Báo cáo doanh thu theo ngày giao đang tạm hoãn. Báo cáo vé vẫn sử dụng được."
            : err instanceof Error
              ? err.message
              : "Không tải được báo cáo thống kê.",
      }
    } finally {
      this.finishScreenController("report", controller)
      if (generation === this.generation) this.publish()
    }
  }

  // ── Page 3, 4, 6: Catalog loaders ───────────────────────────────────────────

  async loadArtifacts(museum: string, force = false) {
    this.guard(museum)
    if (
      !force &&
      this.artifactsState.museumId === museum &&
      (this.artifactsState.loaded || this.artifactsState.loading)
    ) {
      return
    }
    const generation = this.generation
    const controller = this.beginScreenController("artifacts")
    this.artifactsState = {
      museumId: museum,
      items: this.artifactsState.museumId === museum ? this.artifactsState.items : [],
      loading: true,
      error: "",
      loaded: this.artifactsState.museumId === museum ? this.artifactsState.loaded : false,
    }
    this.publish()

    try {
      const rows = await this.all<Artifact>(
        `/admin/museums/${museum}/artifacts`,
        controller.signal,
        museum
      )
      if (generation !== this.generation || this.selectedMuseum !== museum) return
      this.artifactsState = {
        museumId: museum,
        items: rows.map((row) => catalogItem("artifact", row)),
        loading: false,
        error: "",
        loaded: true,
      }
    } catch (err) {
      if (
        err instanceof AdminRequestAbortedError ||
        generation !== this.generation ||
        this.selectedMuseum !== museum
      ) {
        return
      }
      this.artifactsState = {
        ...this.artifactsState,
        museumId: museum,
        loading: false,
        error: err instanceof Error ? err.message : "Không tải được danh sách hiện vật.",
      }
    } finally {
      this.finishScreenController("artifacts", controller)
      if (generation === this.generation) this.publish()
    }
  }

  async loadTicketTypes(museum: string, force = false) {
    this.guard(museum)
    if (
      !force &&
      this.ticketsState.museumId === museum &&
      (this.ticketsState.loaded || this.ticketsState.loading)
    ) {
      return
    }
    const generation = this.generation
    const controller = this.beginScreenController("tickets")
    this.ticketsState = {
      museumId: museum,
      items: this.ticketsState.museumId === museum ? this.ticketsState.items : [],
      loading: true,
      error: "",
      loaded: this.ticketsState.museumId === museum ? this.ticketsState.loaded : false,
    }
    this.publish()

    try {
      const rows = await this.all<TicketType>(
        `/admin/museums/${museum}/ticket-types`,
        controller.signal,
        museum
      )
      if (generation !== this.generation || this.selectedMuseum !== museum) return
      this.ticketsState = {
        museumId: museum,
        items: rows.map((row) => catalogItem("ticket", row)),
        loading: false,
        error: "",
        loaded: true,
      }
    } catch (err) {
      if (
        err instanceof AdminRequestAbortedError ||
        generation !== this.generation ||
        this.selectedMuseum !== museum
      ) {
        return
      }
      this.ticketsState = {
        ...this.ticketsState,
        museumId: museum,
        loading: false,
        error: err instanceof Error ? err.message : "Không tải được bảng giá vé.",
      }
    } finally {
      this.finishScreenController("tickets", controller)
      if (generation === this.generation) this.publish()
    }
  }

  async loadProducts(museum: string, force = false) {
    this.guard(museum)
    if (
      !force &&
      this.productsState.museumId === museum &&
      (this.productsState.loaded || this.productsState.loading)
    ) {
      return
    }
    const generation = this.generation
    const controller = this.beginScreenController("products")
    this.productsState = {
      museumId: museum,
      items: this.productsState.museumId === museum ? this.productsState.items : [],
      loading: true,
      error: "",
      loaded: this.productsState.museumId === museum ? this.productsState.loaded : false,
    }
    this.publish()

    try {
      const rows = await this.all<SouvenirProduct>(
        `/admin/museums/${museum}/products`,
        controller.signal,
        museum
      )
      if (generation !== this.generation || this.selectedMuseum !== museum) return
      this.productsState = {
        museumId: museum,
        items: rows.map((row) => catalogItem("product", row)),
        loading: false,
        error: "",
        loaded: true,
      }
    } catch (err) {
      if (
        err instanceof AdminRequestAbortedError ||
        generation !== this.generation ||
        this.selectedMuseum !== museum
      ) {
        return
      }
      this.productsState = {
        ...this.productsState,
        museumId: museum,
        loading: false,
        error: err instanceof Error ? err.message : "Không tải được danh sách sản phẩm lưu niệm.",
      }
    } finally {
      this.finishScreenController("products", controller)
      if (generation === this.generation) this.publish()
    }
  }

  // ── Page 5: Gate ticket orders ──────────────────────────────────────────────

  async loadTicketOrders(
    museum: string,
    params: { visitDate: string; status?: string; limit?: number; offset?: number }
  ) {
    this.guard(museum)
    const generation = this.generation
    const controller = this.beginScreenController("gate")
    const visitDate = params.visitDate
    const status = params.status ?? ""
    const limit = params.limit ?? 20
    const offset = params.offset ?? 0

    this.gateOrdersState = {
      museumId: museum,
      visitDate,
      status,
      limit,
      offset,
      total: this.gateOrdersState.museumId === museum ? this.gateOrdersState.total : 0,
      rows: this.gateOrdersState.museumId === museum ? this.gateOrdersState.rows : [],
      loading: true,
      error: "",
    }
    this.publish()

    try {
      const q = new URLSearchParams()
      q.set("limit", String(limit))
      q.set("offset", String(offset))
      if (visitDate) q.set("visit_date", visitDate)
      if (status) q.set("status", status)

      const result = await this.request<PaginatedResponse<TicketOrder>>(
        `/admin/museums/${museum}/ticket-orders?${q.toString()}`,
        { signal: controller.signal, museumScope: museum }
      )
      if (generation !== this.generation || this.selectedMuseum !== museum) return
      this.gateOrdersState = {
        museumId: museum,
        visitDate,
        status,
        limit,
        offset,
        total: result.pagination.total,
        rows: result.data.map((o) => this.mapOrder(o, "ticket", false)),
        loading: false,
        error: "",
      }
    } catch (err) {
      if (
        err instanceof AdminRequestAbortedError ||
        generation !== this.generation ||
        this.selectedMuseum !== museum
      ) {
        return
      }
      this.gateOrdersState = {
        ...this.gateOrdersState,
        museumId: museum,
        visitDate,
        status,
        limit,
        offset,
        loading: false,
        error: err instanceof Error ? err.message : "Không tải được danh sách soát vé.",
      }
    } finally {
      this.finishScreenController("gate", controller)
      if (generation === this.generation) this.publish()
    }
  }

  // ── Page 7: Shop orders ─────────────────────────────────────────────────────

  async loadShopOrders(
    museum: string,
    params: { status?: string; limit?: number; offset?: number }
  ) {
    this.guard(museum)
    const generation = this.generation
    const controller = this.beginScreenController("shop-orders")
    const status = params.status ?? ""
    const limit = params.limit ?? 20
    const offset = params.offset ?? 0

    this.shopOrdersState = {
      museumId: museum,
      status,
      limit,
      offset,
      total: this.shopOrdersState.museumId === museum ? this.shopOrdersState.total : 0,
      rows: this.shopOrdersState.museumId === museum ? this.shopOrdersState.rows : [],
      loading: true,
      error: "",
    }
    this.publish()

    try {
      const q = new URLSearchParams()
      q.set("limit", String(limit))
      q.set("offset", String(offset))
      if (status) q.set("status", status)

      const result = await this.request<PaginatedResponse<ShopOrder>>(
        `/admin/museums/${museum}/shop-orders?${q.toString()}`,
        { signal: controller.signal, museumScope: museum }
      )
      if (generation !== this.generation || this.selectedMuseum !== museum) return
      this.shopOrdersState = {
        museumId: museum,
        status,
        limit,
        offset,
        total: result.pagination.total,
        rows: result.data.map((o) => this.mapOrder(o, "shop", false)),
        loading: false,
        error: "",
      }
    } catch (err) {
      if (
        err instanceof AdminRequestAbortedError ||
        generation !== this.generation ||
        this.selectedMuseum !== museum
      ) {
        return
      }
      this.shopOrdersState = {
        ...this.shopOrdersState,
        museumId: museum,
        status,
        limit,
        offset,
        loading: false,
        error: err instanceof Error ? err.message : "Không tải được danh sách đơn hàng lưu niệm.",
      }
    } finally {
      this.finishScreenController("shop-orders", controller)
      if (generation === this.generation) this.publish()
    }
  }

  // ── Page 8: Admin media library ─────────────────────────────────────────────

  async loadMedia(
    museum: string,
    params: {
      entityType?: "" | MediaEntityType
      entityId?: string
      limit?: number
      offset?: number
    } = {}
  ) {
    this.guard(museum)
    const generation = this.generation
    const controller = this.beginScreenController("media")
    const entityType = params.entityType ?? ""
    const entityId = params.entityId ?? ""
    const limit = params.limit ?? 24
    const offset = params.offset ?? 0

    this.mediaState = {
      museumId: museum,
      entityType,
      entityId,
      limit,
      offset,
      total: this.mediaState.museumId === museum ? this.mediaState.total : 0,
      assets: this.mediaState.museumId === museum ? this.mediaState.assets : [],
      loading: true,
      error: "",
    }
    this.publish()

    try {
      const q = new URLSearchParams()
      q.set("museum_id", museum)
      q.set("limit", String(limit))
      q.set("offset", String(offset))
      if (entityType) q.set("entity_type", entityType)
      if (entityId) q.set("entity_id", entityId)

      const result = await this.request<PaginatedResponse<MediaAsset>>(
        `/admin/media?${q.toString()}`,
        { signal: controller.signal, museumScope: museum }
      )
      if (generation !== this.generation || this.selectedMuseum !== museum) return

      this.mediaState = {
        museumId: museum,
        entityType,
        entityId,
        limit,
        offset,
        total: result.pagination.total,
        assets: result.data.map((row) => this.mapMediaAsset(row)),
        loading: false,
        error: "",
      }
    } catch (err) {
      if (
        err instanceof AdminRequestAbortedError ||
        generation !== this.generation ||
        this.selectedMuseum !== museum
      ) {
        return
      }
      this.mediaState = {
        ...this.mediaState,
        museumId: museum,
        entityType,
        entityId,
        limit,
        offset,
        loading: false,
        error: err instanceof Error ? err.message : "Không tải được thư viện media.",
      }
    } finally {
      this.finishScreenController("media", controller)
      if (generation === this.generation) this.publish()
    }
  }

  async ensureUploadTargets(museum: string) {
    this.guard(museum)
    await Promise.all([this.loadArtifacts(museum), this.loadProducts(museum)])
  }

  // ── Guards & Write helpers ──────────────────────────────────────────────────

  private guard(museum: string) {
    if (!this.profile || !this.museumsList.some((m) => m.id === museum)) {
      throw new Error("Bạn không có quyền quản lý bảo tàng này.")
    }
  }

  private async write<T>(operation: () => Promise<T>): Promise<T> {
    if (this.saving) throw new Error("Vui lòng chờ thao tác hiện tại hoàn tất.")
    this.saving = true
    this.publish()
    try {
      return await operation()
    } finally {
      this.saving = false
      this.publish()
    }
  }

  // ── Catalog Writes ──────────────────────────────────────────────────────────

  async save(
    museum: string,
    kind: AdminKind,
    id: string,
    name: string,
    status: string,
    fields: AdminFields
  ) {
    if (kind === "exhibit") throw new Error("Backend chưa hỗ trợ triển lãm.")
    if (id || kind !== "museum") this.guard(museum)

    return this.write(async () => {
      const body: Record<string, unknown> = {
        name,
        description: fields.description || null,
      }
      if (kind === "museum") {
        Object.assign(body, {
          slug: fields.slug,
          city: fields.city || null,
          address: fields.address || null,
          status,
        })
      } else if (kind === "artifact") {
        Object.assign(body, {
          inventory_code: fields.code || null,
          period: fields.period || null,
          status,
        })
      } else if (kind === "product") {
        Object.assign(body, {
          sku: fields.code?.trim() ? fields.code.trim() : null,
          price: fields.price,
          stock_quantity: Number(fields.stock),
          status,
        })
      } else if (kind === "ticket") {
        Object.assign(body, { price: fields.price })
        if (!id) {
          body.is_available = true
        }
      }

      const path = id
        ? `/admin/${resources[kind]}/${id}`
        : kind === "museum"
          ? "/admin/museums"
          : `/admin/museums/${museum}/${resources[kind]}`

      const result = await this.request<ApiResponse<CatalogRow>>(path, {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(body),
        museumScope: kind === "museum" && !id ? undefined : museum,
      })

      const item = catalogItem(kind, result.data)
      if (kind === "museum") {
        this.museumsList = id
          ? this.museumsList.map((m) => (m.id === item.id ? item : m))
          : [...this.museumsList.filter((m) => m.id !== item.id), item]
        if (!id && this.museumsList.length === 1) {
          this.selectedMuseum = item.id
        }
      } else if (kind === "artifact") {
        this.artifactsState = {
          ...this.artifactsState,
          museumId: museum,
          items: id
            ? this.artifactsState.items.map((x) => (x.id === item.id ? item : x))
            : [item, ...this.artifactsState.items],
        }
      } else if (kind === "product") {
        this.productsState = {
          ...this.productsState,
          museumId: museum,
          items: id
            ? this.productsState.items.map((x) => (x.id === item.id ? item : x))
            : [item, ...this.productsState.items],
        }
      } else if (kind === "ticket") {
        this.ticketsState = {
          ...this.ticketsState,
          museumId: museum,
          items: id
            ? this.ticketsState.items.map((x) => (x.id === item.id ? item : x))
            : [item, ...this.ticketsState.items],
        }
      }
      return item
    })
  }

  async setTicketAvailability(
    museum: string,
    id: string,
    isAvailable: boolean
  ): Promise<AdminItem> {
    this.guard(museum)
    return this.write(async () => {
      const result = await this.request<ApiResponse<TicketType>>(`/admin/ticket-types/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_available: isAvailable }),
        museumScope: museum,
      })
      const item = catalogItem("ticket", result.data)
      this.ticketsState = {
        ...this.ticketsState,
        museumId: museum,
        items: this.ticketsState.items.map((x) => (x.id === item.id ? item : x)),
      }
      return item
    })
  }

  // ── Order Details & Mutations ───────────────────────────────────────────────

  async loadOrderDetail(
    museum: string,
    id: string,
    kind: "ticket" | "shop"
  ): Promise<ConnectedOrder> {
    this.guard(museum)
    const resource = kind === "ticket" ? "ticket-orders" : "shop-orders"
    const res = await this.request<
      ApiResponse<
        | (TicketOrder | ShopOrder)
        | { order: ShopOrder; items: ShopOrder["items"]; invoice: ShopOrder["invoice"] }
      >
    >(`/${resource}/${id}`, { museumScope: museum })

    const rawOrder =
      "order" in res.data
        ? { ...res.data.order, items: res.data.items, invoice: res.data.invoice }
        : res.data
    if (kind === "ticket" && (this.ticketsState.museumId !== museum || !this.ticketsState.loaded)) {
      await this.loadTicketTypes(museum).catch(() => {})
    }
    const detail = this.mapOrder(rawOrder, kind, true)

    if (kind === "ticket") {
      this.gateOrdersState = {
        ...this.gateOrdersState,
        rows: this.gateOrdersState.rows.map((o) => (o.id === id ? detail : o)),
      }
    } else {
      this.shopOrdersState = {
        ...this.shopOrdersState,
        rows: this.shopOrdersState.rows.map((o) => (o.id === id ? detail : o)),
      }
    }
    this.publish()
    return detail
  }

  async redeem(
    museum: string,
    code: string
  ): Promise<{ status: string; usedAt?: string; id?: string; entryCode: string }> {
    this.guard(museum)
    const normalized = code.trim()
    return this.write(async () => {
      try {
        const res = await this.request<ApiResponse<Partial<TicketOrder>> | Record<string, unknown>>(
          "/admin/ticket-orders/redeem",
          {
            method: "POST",
            body: JSON.stringify({ entry_code: normalized }),
            skipForbiddenHandling: true,
            museumScope: museum,
          }
        )
        const orderData =
          res &&
          typeof res === "object" &&
          "data" in res &&
          res.data &&
          typeof res.data === "object"
            ? (res.data as Partial<TicketOrder>)
            : undefined
        const nextStatus = orderData?.status ?? "used"
        const nextUsedAt = orderData?.used_at ?? new Date().toISOString()

        this.gateOrdersState = {
          ...this.gateOrdersState,
          rows: this.gateOrdersState.rows.map((o) =>
            (orderData?.id && o.id === orderData.id) || (o.code && o.code === normalized)
              ? { ...o, status: nextStatus, usedAt: nextUsedAt }
              : o
          ),
        }
        return {
          status: nextStatus,
          usedAt: nextUsedAt,
          id: orderData?.id,
          entryCode: orderData?.entry_code ?? normalized,
        }
      } catch (err) {
        if (err instanceof AdminApiError && err.status === 403) {
          // Verify whether the user lost access to selectedMuseum or entered a ticket from another museum.
          await this.handleForbidden(museum, err.message)
        }
        throw err
      }
    })
  }

  async advance(
    museum: string,
    id: string,
    kind: "ticket" | "shop",
    targetStatus: string
  ): Promise<string> {
    this.guard(museum)
    return this.write(async () => {
      const path =
        targetStatus === "cancelled"
          ? `/${kind === "ticket" ? "ticket-orders" : "shop-orders"}/${id}/cancel`
          : `/admin/shop-orders/${id}/fulfillment`

      try {
        const res = await this.request<ApiResponse<Partial<ShopOrder | TicketOrder>> | undefined>(
          path,
          {
            method: targetStatus === "cancelled" ? "POST" : "PATCH",
            ...(targetStatus === "cancelled"
              ? {}
              : { body: JSON.stringify({ status: targetStatus }) }),
            museumScope: museum,
          }
        )
        const serverStatus =
          res &&
          typeof res === "object" &&
          "data" in res &&
          res.data &&
          typeof res.data === "object" &&
          "status" in res.data
            ? String(res.data.status)
            : targetStatus

        if (kind === "shop") {
          if (serverStatus === "cancelled") {
            this.productsState = { ...this.productsState, loaded: false }
            this.overviewCache.delete(`${museum}:day`)
            this.overviewCache.delete(`${museum}:month`)
          } else if (targetStatus === "shipped" || targetStatus === "completed") {
            this.overviewCache.delete(`${museum}:day`)
            this.overviewCache.delete(`${museum}:month`)
          }
          // Reload current filtered shop-orders page so rows leaving the filter disappear and pagination stays accurate.
          await this.loadShopOrders(museum, {
            status: this.shopOrdersState.status,
            limit: this.shopOrdersState.limit,
            offset: this.shopOrdersState.offset,
          })
          if (serverStatus === "cancelled" && this.productsState.museumId === museum) {
            void this.loadProducts(museum, true)
          }
        } else {
          await this.loadTicketOrders(museum, {
            visitDate: this.gateOrdersState.visitDate,
            status: this.gateOrdersState.status,
            limit: this.gateOrdersState.limit,
            offset: this.gateOrdersState.offset,
          })
        }
        return serverStatus
      } catch (err) {
        if (isStaleOrderError(err)) {
          if (kind === "shop") {
            await this.loadShopOrders(museum, {
              status: this.shopOrdersState.status,
              limit: this.shopOrdersState.limit,
              offset: this.shopOrdersState.offset,
            })
          } else {
            await this.loadTicketOrders(museum, {
              visitDate: this.gateOrdersState.visitDate,
              status: this.gateOrdersState.status,
              limit: this.gateOrdersState.limit,
              offset: this.gateOrdersState.offset,
            })
          }
        }
        throw err
      }
    })
  }

  // ── Media Writes ────────────────────────────────────────────────────────────

  async upload(museum: string, target: string, file: File) {
    this.guard(museum)
    const item = [...this.artifactsState.items, ...this.productsState.items].find(
      (i) =>
        i.id === target && i.museum === museum && (i.kind === "artifact" || i.kind === "product")
    )
    if (!item) throw new Error("Chọn hiện vật hoặc sản phẩm trong bảo tàng.")
    if (!file.size || file.size > 10 * 1024 * 1024) {
      throw new Error("Tệp phải có dung lượng từ 1 byte đến 10 MB.")
    }
    return this.write(async () => {
      const body = new FormData()
      body.set("file", file)
      body.set("museum_id", museum)
      body.set("entity_id", target)
      body.set("entity_type", item.kind === "artifact" ? "artifact" : "souvenir")
      body.set("media_type", file.type.startsWith("video/") ? "video" : "image")
      const { data } = await this.request<ApiResponse<MediaAsset>>("/admin/media", {
        method: "POST",
        body,
        museumScope: museum,
      })
      const mapped = {
        ...this.mapMediaAsset(data),
        entityName: this.resolveTargetName(museum, data.entity_id, data.entity_name),
      }
      if (this.mediaState.museumId === museum) {
        await this.loadMedia(museum, {
          entityType: this.mediaState.entityType,
          entityId: this.mediaState.entityId,
          limit: this.mediaState.limit,
          offset: 0,
        })
      }
      return mapped
    })
  }

  async updateMedia(museum: string, id: string, sequence: number, primary: boolean) {
    this.guard(museum)
    return this.write(async () => {
      const { data } = await this.request<ApiResponse<MediaAsset>>(`/admin/media/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ sort_order: sequence, is_primary: primary }),
        museumScope: museum,
      })
      const updated: ConnectedMediaAsset = {
        ...this.mapMediaAsset(data),
        entityName: this.resolveTargetName(museum, data.entity_id, data.entity_name),
      }
      this.mediaState = {
        ...this.mediaState,
        assets: this.mediaState.assets.map((a) =>
          a.id === id
            ? updated
            : primary && a.target === data.entity_id
              ? { ...a, primary: false }
              : a
        ),
      }
    })
  }

  async removeMedia(museum: string, id: string) {
    this.guard(museum)
    return this.write(async () => {
      await this.request(`/admin/media/${id}`, {
        method: "DELETE",
        museumScope: museum,
      })
      if (this.mediaState.museumId === museum) {
        const remaining = this.mediaState.assets.filter((a) => a.id !== id)
        const nextOffset =
          remaining.length === 0 && this.mediaState.offset > 0
            ? Math.max(0, this.mediaState.offset - this.mediaState.limit)
            : this.mediaState.offset
        await this.loadMedia(museum, {
          entityType: this.mediaState.entityType,
          entityId: this.mediaState.entityId,
          limit: this.mediaState.limit,
          offset: nextOffset,
        })
      }
    })
  }

  // ── Auth ────────────────────────────────────────────────────────────────────

  async signIn(email: string, password: string) {
    const { error } = await this.supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    await this.initialize()
  }

  async signOut() {
    this.generation++
    this.clearSession()
    this.error = ""
    this.publish()
    const { error } = await this.supabase.auth.signOut()
    if (error) throw error
  }

  watchAuth() {
    const { data } = this.supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        this.generation++
        this.clearSession()
        this.loading = false
        this.publish()
      }
    })
    return () => data.subscription.unsubscribe()
  }
}
