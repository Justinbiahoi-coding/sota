export interface CancellableTicketLike {
  id?: string
  demo?: boolean
  status?: string
}

export interface CancellableOrderLike {
  id?: string
  demo?: boolean
  sandbox?: boolean
  status?: string
}

export function canCancelTicket(ticket: CancellableTicketLike): boolean {
  return Boolean(ticket.id && !ticket.demo && ticket.status === "confirmed")
}

export function canCancelOrder(order: CancellableOrderLike): boolean {
  return Boolean(order.id && !order.demo && !order.sandbox && order.status === "confirmed")
}

export function translateCancelError(error: unknown, kind: "ticket" | "order"): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : ""

  if (code === "visit_date_passed") {
    return "Không thể hủy vé cho ngày tham quan hôm nay hoặc đã qua."
  }
  if (code === "already_shipped") {
    return "Đơn hàng đang được giao nên không thể hủy."
  }
  if (code === "order_not_cancellable") {
    return kind === "ticket"
      ? "Vé này không ở trạng thái có thể hủy."
      : "Đơn hàng này không ở trạng thái có thể hủy."
  }

  return kind === "ticket"
    ? "Chưa thể hủy vé lúc này. Vui lòng thử lại."
    : "Chưa thể hủy đơn hàng lúc này. Vui lòng thử lại."
}

export function ticketStatusBadgeClass(status?: string): string {
  if (status === "cancelled") {
    return "border-rose-300 bg-rose-50 text-rose-800"
  }
  if (status === "used") {
    return "border-stone-300 bg-stone-100 text-stone-700"
  }
  if (status === "pending") {
    return "border-amber-300 bg-amber-50 text-amber-800"
  }
  return "border-emerald-700/30 bg-emerald-50 text-emerald-800"
}

