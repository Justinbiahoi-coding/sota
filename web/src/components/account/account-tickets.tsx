import { canCancelTicket } from "@/lib/account-utils"
import { formatPrice } from "@/lib/mock-data"
import { formatVndOrPrice } from "@/lib/shop-price"
import { TicketCheck } from "lucide-react"
import "./account.css"

export type AccountTicket = {
  id?: string
  code: string | null
  invoice?: string
  museum: string
  date: string
  time: string
  adults?: number
  children: number
  total: number
  status?: string
  demo?: boolean
}

const STATUS_LABEL: Record<string, string> = {
  confirmed: "Đã xác nhận",
  used: "Đã soát vé",
  pending: "Chờ thanh toán",
  cancelled: "Đã hủy",
}

const vnd = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })
const weekday = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "UTC" })

/** Splits a visit date into what a ticket stub prints: the day large, the month and weekday small. */
function stub(date: string) {
  const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})/.exec(date) ?? []
  if (!year) return null
  return {
    day,
    month: `tháng ${Number(month)}, ${year}`,
    weekday: weekday.format(new Date(`${year}-${month}-${day}T00:00:00Z`)),
  }
}

function price(ticket: AccountTicket) {
  if (!ticket.total) return "Miễn phí"
  if (ticket.demo) return formatPrice(ticket.total)
  return ticket.id ? vnd.format(ticket.total) : formatVndOrPrice(ticket.total)
}

export function AccountTickets({
  tickets,
  cancellingId,
  onShowCode,
  onCancel,
}: {
  tickets: AccountTicket[]
  cancellingId: string | null
  onShowCode: (ticket: AccountTicket) => void
  onCancel: (ticket: AccountTicket) => void
}) {
  return (
    <ul className="sota-tickets">
      {tickets.map((ticket) => {
        const day = stub(ticket.date)
        return (
          <li key={ticket.id ?? ticket.code} className="sota-ticket" data-status={ticket.status}>
            <p className="sota-ticket__date">
              {day ? (
                <>
                  <strong>{day.day}</strong>
                  <span>{day.month}</span>
                  <span>{day.weekday}</span>
                </>
              ) : (
                <span>{ticket.date}</span>
              )}
            </p>
            <div className="sota-ticket__body">
              <h3>{ticket.museum}</h3>
              <p className="sota-ticket__facts">
                <span>{ticket.time}</span>
                {ticket.adults ? (
                  <span>
                    {ticket.adults} khách{ticket.children ? ` (gồm ${ticket.children} trẻ em)` : ""}
                  </span>
                ) : null}
                <span>{price(ticket)}</span>
              </p>
              <p className="sota-ticket__code">
                {ticket.code}
                {ticket.invoice && <span>{ticket.invoice}</span>}
              </p>
            </div>
            <div className="sota-ticket__side">
              {ticket.status && (
                <p className="sota-ticket__status">
                  {STATUS_LABEL[ticket.status] ?? ticket.status}
                </p>
              )}
              {ticket.code && ticket.status !== "cancelled" && (
                <button
                  type="button"
                  className="gallery-action gallery-action-muted"
                  aria-haspopup="dialog"
                  onClick={() => onShowCode(ticket)}
                >
                  <TicketCheck className="size-4" aria-hidden="true" /> Xem mã QR
                </button>
              )}
              {canCancelTicket(ticket) && ticket.id && (
                <button
                  type="button"
                  className="sota-account-cancel"
                  disabled={cancellingId === ticket.id}
                  aria-label={`Hủy vé ${ticket.museum}`}
                  aria-haspopup="dialog"
                  onClick={() => onCancel(ticket)}
                >
                  {cancellingId === ticket.id ? "Đang hủy…" : "Hủy vé"}
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
