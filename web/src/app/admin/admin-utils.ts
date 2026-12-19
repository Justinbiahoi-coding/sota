import type { AdminItem } from "@/lib/mock-data"

export const VN_TIME_ZONE = "Asia/Ho_Chi_Minh"

export type OverviewPeriodMode = "day" | "month"

export interface NormalizedStatsDailyPoint {
  date: string
  tickets_sold: number
  ticket_revenue: number
}

export interface NormalizedAdminStats {
  summary: {
    tickets_sold: number
    ticket_revenue: number
    pending_shop_orders: number
  }
  daily: NormalizedStatsDailyPoint[]
  hourly: { hour: number; tickets_sold: number; ticket_revenue: number }[]
}

export interface OverviewChartBar {
  key: string
  label: string
  fullLabel: string
  tickets: number
  revenue: number
}

export interface TicketTypeBreakdownSlice {
  id: string
  name: string
  quantity: number
  revenue: number
}

export interface ReportDailyChartBar {
  key: string
  label: string
  fullLabel: string
  revenue: number
}

const vnIsoDateFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: VN_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

const vnTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: VN_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

const vnDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: VN_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

function pad2(value: number): string {
  return String(value).padStart(2, "0")
}

export function getVietnamDateKey(offsetDays = 0, now = new Date()): string {
  const todayStr = vnIsoDateFormatter.format(now)
  if (offsetDays === 0) return todayStr
  const [y, m, d] = todayStr.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d + offsetDays)).toISOString().slice(0, 10)
}

export function formatVietnamTimeHHmm(date = new Date()): string {
  return vnTimeFormatter.format(date)
}

export function formatVietnamDateTime(iso?: string | null): string {
  if (!iso) return ""
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return ""
  const parts = vnDateTimeFormatter.formatToParts(parsed)
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]))
  return `${map.day}/${map.month}/${map.year} ${map.hour}:${map.minute}`
}

export function formatShortDateVi(ymd: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd
  const [y, m, d] = ymd.split("-")
  return `${d}/${m}/${y}`
}

export function getOverviewDateRange(
  mode: OverviewPeriodMode,
  now = new Date()
): { from: string; to: string } {
  const to = getVietnamDateKey(0, now)
  if (mode === "day") {
    return { from: to, to }
  }
  const [year, month] = to.split("-").map(Number)
  const startTotalMonths = year * 12 + (month - 1) - 11
  const startYear = Math.floor(startTotalMonths / 12)
  const startMonth = (startTotalMonths % 12) + 1
  return {
    from: `${startYear}-${pad2(startMonth)}-01`,
    to,
  }
}

export function buildOverviewChartSeries(
  mode: OverviewPeriodMode,
  { daily, hourly }: Pick<NormalizedAdminStats, "daily" | "hourly">,
  periodEnd = getVietnamDateKey()
): OverviewChartBar[] {
  if (mode === "day") {
    const byHour = new Map(hourly.map((row) => [row.hour, row]))
    return Array.from({ length: 24 }, (_, hour) => {
      const label = `${pad2(hour)}:00`
      return {
        key: `${periodEnd}T${label}`,
        label,
        fullLabel: `${label} – ${pad2(hour)}:59`,
        tickets: byHour.get(hour)?.tickets_sold ?? 0,
        revenue: byHour.get(hour)?.ticket_revenue ?? 0,
      }
    })
  }

  const byMonth = new Map<string, { tickets: number; revenue: number }>()
  for (const row of daily) {
    const monthKey = row.date.slice(0, 7)
    if (!/^\d{4}-\d{2}$/.test(monthKey)) continue
    const prev = byMonth.get(monthKey) ?? { tickets: 0, revenue: 0 }
    byMonth.set(monthKey, {
      tickets: prev.tickets + row.tickets_sold,
      revenue: prev.revenue + row.ticket_revenue,
    })
  }

  const [endYear, endMonth] = periodEnd.split("-").map(Number)
  const endTotalMonths = endYear * 12 + (endMonth - 1)
  const bars: OverviewChartBar[] = []
  for (let i = 11; i >= 0; i -= 1) {
    const totalMonths = endTotalMonths - i
    const y = Math.floor(totalMonths / 12)
    const m = (totalMonths % 12) + 1
    const key = `${y}-${pad2(m)}`
    const val = byMonth.get(key) ?? { tickets: 0, revenue: 0 }
    bars.push({
      key,
      label: `T${m}/${String(y).slice(-2)}`,
      fullLabel: `Tháng ${pad2(m)}/${y}`,
      tickets: val.tickets,
      revenue: val.revenue,
    })
  }
  return bars
}

export function buildReportDailyChartSeries(
  from: string,
  to: string,
  daily: { date: string; revenue: string | number }[]
): ReportDailyChartBar[] {
  const byDay = new Map<string, number>()
  for (const row of daily) {
    const key = row.date.slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue
    byDay.set(key, (byDay.get(key) ?? 0) + toFiniteNumber(row.revenue))
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to) {
    const [fy, fm, fd] = from.split("-").map(Number)
    const [ty, tm, td] = to.split("-").map(Number)
    const startMs = Date.UTC(fy, fm - 1, fd)
    const endMs = Date.UTC(ty, tm - 1, td)
    const spanDays = Math.round((endMs - startMs) / 86_400_000) + 1
    if (spanDays >= 1 && spanDays <= 62) {
      const bars: ReportDailyChartBar[] = []
      for (let i = 0; i < spanDays; i += 1) {
        const key = new Date(startMs + i * 86_400_000).toISOString().slice(0, 10)
        const [, m, d] = key.split("-")
        bars.push({
          key,
          label: `${d}/${m}`,
          fullLabel: formatShortDateVi(key),
          revenue: byDay.get(key) ?? 0,
        })
      }
      return bars
    }
  }

  return Array.from(byDay.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, revenue]) => {
      const [, m, d] = key.split("-")
      return {
        key,
        label: `${d}/${m}`,
        fullLabel: formatShortDateVi(key),
        revenue,
      }
    })
}

export function buildTicketTypeBreakdown(
  byType: { id: string; name: string; quantity: number; revenue?: string | number }[],
  rows: { ticket_type_name: string; quantity: number; line_total: string | number }[]
): TicketTypeBreakdownSlice[] {
  const hasServerRevenue =
    byType.length > 0 && byType.every((item) => item.revenue !== undefined && item.revenue !== null)

  if (hasServerRevenue) {
    return byType.map((item) => ({
      id: item.id,
      name: item.name,
      quantity: toFiniteNumber(item.quantity),
      revenue: toFiniteNumber(item.revenue),
    }))
  }

  const revenueByName = new Map<string, number>()
  const quantityByName = new Map<string, number>()
  for (const row of rows) {
    const name = row.ticket_type_name
    revenueByName.set(name, (revenueByName.get(name) ?? 0) + toFiniteNumber(row.line_total))
    quantityByName.set(name, (quantityByName.get(name) ?? 0) + toFiniteNumber(row.quantity))
  }

  const seenNames = new Set<string>()
  const result: TicketTypeBreakdownSlice[] = byType.map((item) => {
    seenNames.add(item.name)
    return {
      id: item.id,
      name: item.name,
      quantity: toFiniteNumber(item.quantity),
      revenue: revenueByName.get(item.name) ?? 0,
    }
  })

  for (const [name, revenue] of revenueByName.entries()) {
    if (seenNames.has(name)) continue
    result.push({
      id: name,
      name,
      quantity: quantityByName.get(name) ?? 0,
      revenue,
    })
  }

  return result
}

function toFiniteNumber(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value ?? 0)
  return Number.isFinite(num) ? num : 0
}

export function normalizeAdminStats(raw: unknown): NormalizedAdminStats {
  const root =
    raw && typeof raw === "object" && "data" in raw && (raw as { data?: unknown }).data
      ? (raw as { data: Record<string, unknown> }).data
      : ((raw ?? {}) as Record<string, unknown>)

  const summaryRaw = (root.summary ?? {}) as Record<string, unknown>
  const dailyRaw = Array.isArray(root.daily) ? root.daily : []
  const hourlyRaw = Array.isArray(root.hourly) ? root.hourly : []

  return {
    summary: {
      tickets_sold: toFiniteNumber(summaryRaw.tickets_sold),
      ticket_revenue: toFiniteNumber(summaryRaw.ticket_revenue),
      pending_shop_orders: toFiniteNumber(summaryRaw.pending_shop_orders),
    },
    daily: dailyRaw
      .filter((entry): entry is Record<string, unknown> =>
        Boolean(entry && typeof entry === "object")
      )
      .map((entry) => ({
        date: String(entry.date ?? entry.day ?? "").slice(0, 10),
        tickets_sold: toFiniteNumber(entry.tickets_sold ?? entry.tickets ?? entry.count),
        ticket_revenue: toFiniteNumber(entry.ticket_revenue ?? entry.revenue),
      }))
      .filter((entry) => /^\d{4}-\d{2}-\d{2}$/.test(entry.date)),
    hourly: hourlyRaw
      .filter((entry): entry is Record<string, unknown> =>
        Boolean(entry && typeof entry === "object")
      )
      .map((entry) => ({
        hour: Number(entry.hour ?? Number.NaN),
        tickets_sold: toFiniteNumber(entry.tickets_sold),
        ticket_revenue: toFiniteNumber(entry.ticket_revenue),
      }))
      .filter((entry) => Number.isInteger(entry.hour) && entry.hour >= 0 && entry.hour < 24),
  }
}

export function isStaleOrderError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false
  const status = "status" in err ? Number((err as { status?: unknown }).status) : 0
  const code = "code" in err ? String((err as { code?: unknown }).code ?? "") : ""
  return (
    status === 409 ||
    [
      "invalid_transition",
      "order_not_cancellable",
      "already_shipped",
      "visit_date_passed",
      "order_not_confirmed",
      "already_used",
    ].includes(code)
  )
}

export function translateAdminError(
  err: unknown,
  context: "redeem" | "product" | "order" | "cancel" | "media" | "general" = "general"
): string {
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code ?? "")
      : ""
  const fallback =
    err instanceof Error && err.message ? err.message : "Không thực hiện được yêu cầu."

  if (context === "redeem") {
    switch (code) {
      case "already_used":
        return "Mã vé này đã được sử dụng trước đó."
      case "wrong_visit_date":
        return "Vé sai ngày tham quan. Chỉ soát được vé có ngày tham quan là hôm nay."
      case "entry_code_not_found":
        return "Không tìm thấy mã vé trong bảo tàng."
      case "order_not_confirmed":
        return "Vé chưa được xác nhận hoặc đã bị hủy nên không thể soát."
      case "not_museum_admin":
        return "Bạn không có quyền soát mã vé này trong bảo tàng đang chọn."
      default:
        return fallback
    }
  }

  if (context === "product" && code === "duplicate_sku") {
    return "Mã SKU này đã tồn tại trong bảo tàng. Vui lòng dùng mã SKU khác."
  }

  if (context === "order" || context === "cancel") {
    switch (code) {
      case "invalid_transition":
        return "Trạng thái đơn hàng đã thay đổi ở phiên khác. Danh sách đã được tải lại."
      case "order_not_cancellable":
        return "Đơn hàng hiện không thể hủy. Danh sách đã được tải lại."
      case "already_shipped":
        return "Đơn hàng đã chuyển sang đang giao nên không thể hủy."
      case "visit_date_passed":
        return "Vé đã đến hoặc qua ngày tham quan nên không thể hủy."
      case "order_not_found":
        return "Không tìm thấy đơn hàng."
      default:
        return fallback
    }
  }

  return fallback
}

export function filterAndPaginateProducts(
  products: AdminItem[],
  query: string,
  outOfStockOnly: boolean,
  page: number,
  pageSize = 20
): {
  items: AdminItem[]
  total: number
  totalPages: number
  page: number
} {
  const term = query.trim().toLocaleLowerCase("vi")
  const filtered = products.filter((item) => {
    if (outOfStockOnly && Number(item.fields.stock ?? 0) !== 0) {
      return false
    }
    if (!term) return true
    return [item.name, item.fields.code].some((value) =>
      value?.toLocaleLowerCase("vi").includes(term)
    )
  })
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    items: filtered.slice(start, start + pageSize),
    total,
    totalPages,
    page: safePage,
  }
}

export function getAdminOrderStatusLabel(
  status: string,
  kind: "ticket" | "shop" | "catalog" = "catalog"
): string {
  if (kind === "shop" && status === "confirmed") return "Chờ giao"
  const labels: Record<string, string> = {
    draft: "Bản nháp",
    published: "Đã xuất bản",
    archived: "Đã lưu trữ",
    available: "Đang bán",
    unavailable: "Ngừng bán",
    confirmed: "Đã xác nhận",
    used: "Đã sử dụng",
    pending: "Chờ thanh toán",
    cancelled: "Đã hủy",
    shipped: "Đang giao",
    completed: "Đã giao",
  }
  return labels[status] ?? status
}
