import { canCancelOrder } from "@/lib/account-utils"
import { formatPrice } from "@/lib/mock-data"
import Link from "next/link"
import "./account.css"

export type AccountOrder = {
  id: string
  invoice?: string
  status?: string
  /** Name of the museum whose shop the order came from. */
  museum?: string
  items: { productId?: string; name: string; qty: number; price: number; image: string }[]
  shippingFee?: number
  total: number
  name: string
  address: string
  createdAt: string
  demo?: boolean
  sandbox?: boolean
}

/** The path an order takes, in the order it takes it. */
const STEPS = [
  { status: "pending", label: "Chờ thanh toán" },
  { status: "confirmed", label: "Đã xác nhận" },
  { status: "shipped", label: "Đang giao hàng" },
  { status: "completed", label: "Hoàn tất" },
]

const vnd = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })
const longDate = new Intl.DateTimeFormat("vi-VN", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

/** The invoice number once it is known; until then a short form of the order id that a person can read out. */
export function orderCode(order: Pick<AccountOrder, "id" | "invoice">) {
  if (order.invoice) return order.invoice
  return /^[0-9a-f]{8}-/i.test(order.id) ? `#${order.id.slice(0, 8).toUpperCase()}` : order.id
}

function orderTitle({ items, museum }: AccountOrder) {
  if (items.length > 0)
    return items.length > 1 ? `${items[0].name} và ${items.length - 1} món khác` : items[0].name
  return museum ? `Quà từ ${museum}` : "Đơn quà lưu niệm"
}

function orderedOn(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : longDate.format(date)
}

export function AccountOrders({
  orders,
  cancellingId,
  onOpen,
  onCancel,
}: {
  orders: AccountOrder[]
  cancellingId: string | null
  onOpen: (order: AccountOrder) => void
  onCancel: (order: AccountOrder) => void
}) {
  return (
    <ul className="sota-orders">
      {orders.map((order) => {
        const code = orderCode(order)
        const cancelled = order.status === "cancelled"
        const step = STEPS.findIndex(({ status }) => status === order.status)
        return (
          <li key={order.id} className="sota-order" data-cancelled={cancelled}>
            <div className="sota-order__what">
              <p className="sota-order__code">Đơn {code}</p>
              <h3>{orderTitle(order)}</h3>
              <p className="sota-order__facts">
                Đặt ngày {orderedOn(order.createdAt)}
                {order.name ? `, giao tới ${order.name}` : ""}.
              </p>
            </div>
            <div className="sota-order__state">
              {order.demo ? (
                <p className="sota-order__status">Đã xác nhận đơn thử nghiệm</p>
              ) : cancelled ? (
                <p className="sota-order__status">Đã hủy</p>
              ) : step < 0 ? (
                <p className="sota-order__status">{order.status}</p>
              ) : (
                <>
                  <ol className="sota-order__track" aria-hidden="true">
                    {STEPS.map(({ status }, index) => (
                      <li key={status} data-done={index <= step} />
                    ))}
                  </ol>
                  <p className="sota-order__status">
                    {STEPS[step].label}
                    <span className="sr-only">
                      , bước {step + 1} trên {STEPS.length}
                    </span>
                  </p>
                </>
              )}
              {order.sandbox && (
                <Link
                  href={`/gio-hang/ket-qua-vnpay?order=${encodeURIComponent(order.id)}`}
                  className="sota-link text-sm"
                >
                  Xem trạng thái VNPay Sandbox
                </Link>
              )}
            </div>
            <p className="sota-order__total">
              {order.demo ? formatPrice(order.total) : vnd.format(order.total)}
            </p>
            <div className="sota-order__actions">
              <button
                type="button"
                className="sota-link"
                aria-haspopup="dialog"
                onClick={() => onOpen(order)}
              >
                Xem chi tiết
              </button>
              {canCancelOrder(order) && (
                <button
                  type="button"
                  className="sota-account-cancel"
                  disabled={cancellingId === order.id}
                  aria-label={`Hủy đơn ${code}`}
                  aria-haspopup="dialog"
                  onClick={() => onCancel(order)}
                >
                  {cancellingId === order.id ? "Đang hủy…" : "Hủy đơn"}
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
