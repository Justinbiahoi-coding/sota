"use client"

import { EntryQr } from "@/components/site/entry-qr"
import { GalleryDialog } from "@/components/site/gallery-dialog"
import { buildVisitIcsContent, formatVisitDate } from "@/lib/booking-utils"
import {
  type DeviceOrder,
  type DeviceTicket,
  readDeviceOrders,
  readDeviceTickets,
  subscribeDeviceHistory,
} from "@/lib/device-history"
import { formatPrice } from "@/lib/mock-data"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

export function DeviceDemoHistory() {
  const params = useSearchParams()
  const ordersSelected = params.get("tab") === "orders"
  const [history, setHistory] = useState<{ tickets: DeviceTicket[]; orders: DeviceOrder[] }>()
  const [ticket, setTicket] = useState<DeviceTicket>()
  const [order, setOrder] = useState<DeviceOrder>()
  const ticketDialog = useRef<HTMLDialogElement>(null)
  const orderDialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const update = () => setHistory({ tickets: readDeviceTickets(), orders: readDeviceOrders() })
    queueMicrotask(update)
    return subscribeDeviceHistory(update)
  }, [])

  function downloadCalendar() {
    if (!ticket) return
    const content = buildVisitIcsContent({
      museumName: ticket.museum,
      address: "",
      date: ticket.date,
      slot: ticket.time,
      code: ticket.code,
    })
    const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `sota-demo-${ticket.code}.ics`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function renderHistory() {
    if (!history) return <p role="status">Đang đọc lịch sử trên thiết bị…</p>
    if (ordersSelected) {
      if (!history.orders.length)
        return <p role="status">Chưa có đơn thử nghiệm trên thiết bị này.</p>
      return (
        <ul className="grid gap-3">
          {[...history.orders].reverse().map((item) => (
            <li
              key={item.id}
              className="gallery-sheet flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div>
                <p className="break-all font-mono font-semibold">{item.id}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {item.items.length} loại vật phẩm · {formatPrice(item.total)}
                </p>
              </div>
              <button
                type="button"
                className="gallery-action gallery-action-muted"
                onClick={() => {
                  setOrder(item)
                  orderDialog.current?.showModal()
                }}
              >
                Xem đơn mẫu {item.id}
              </button>
            </li>
          ))}
        </ul>
      )
    }
    if (!history.tickets.length)
      return <p role="status">Chưa có vé thử nghiệm trên thiết bị này.</p>
    return (
      <ul className="grid gap-3">
        {[...history.tickets].reverse().map((item) => (
          <li
            key={item.code}
            className="gallery-sheet flex flex-wrap items-center justify-between gap-4 p-5"
          >
            <div>
              <p className="font-heading text-xl font-semibold">{item.museum}</p>
              <p className="mt-1 text-sm text-stone-600">
                {formatVisitDate(item.date)} · {item.time} · {item.adults + item.children} khách
              </p>
              <p className="mt-1 font-mono text-sm">{item.code}</p>
            </div>
            <button
              type="button"
              className="gallery-action gallery-action-muted"
              onClick={() => {
                setTicket(item)
                ticketDialog.current?.showModal()
              }}
            >
              Xem vé mẫu {item.code}
            </button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section
      id="thu-nghiem-tren-thiet-bi"
      className="scroll-mt-24 bg-white py-8 text-[#0a0a0a]"
      aria-labelledby="device-history-title"
    >
      <style>{`@media print {
        body:has(dialog[open] .sota-device-ticket-print) > * { visibility: hidden; }
        body:has(dialog[open] .sota-device-ticket-print) #main-content { height: 0; min-height: 0; padding: 0; }
        body:has(dialog[open] .sota-device-ticket-print) :is(.sota-header, .sota-footer) { display: none; }
        dialog[open]:has(.sota-device-ticket-print) { visibility: visible; position: fixed; inset: 0; margin: 0; width: 100%; max-height: none; border: 0; }
        dialog[open]:has(.sota-device-ticket-print) .sota-dialog-head, .sota-device-ticket-print button { display: none; }
        .sota-device-ticket-print, .sota-device-ticket-print * { visibility: visible; }
      }`}</style>
      <div className="gallery-wrap">
        <h2 id="device-history-title" className="font-heading text-3xl font-semibold text-black">
          Thử nghiệm trên thiết bị này
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-stone-600">
          Vé và đơn mẫu được lưu trong trình duyệt này. Người dùng cùng trình duyệt có thể xem lại.
          Các bản mẫu chỉ dùng để minh họa.
        </p>
        <nav aria-label="Lịch sử thử nghiệm" className="my-5 flex flex-wrap gap-2">
          <Link
            href="/tai-khoan?tab=tickets#thu-nghiem-tren-thiet-bi"
            aria-current={!ordersSelected ? "page" : undefined}
            className={`gallery-action${ordersSelected ? " gallery-action-muted" : ""}`}
          >
            Vé trên thiết bị ({history?.tickets.length ?? 0})
          </Link>
          <Link
            href="/tai-khoan?tab=orders#thu-nghiem-tren-thiet-bi"
            aria-current={ordersSelected ? "page" : undefined}
            className={`gallery-action${ordersSelected ? "" : " gallery-action-muted"}`}
          >
            Đơn trên thiết bị ({history?.orders.length ?? 0})
          </Link>
        </nav>
        {renderHistory()}
      </div>
      <GalleryDialog dialogRef={ticketDialog} title="Vé thử nghiệm trên thiết bị">
        {ticket && (
          <div className="sota-device-ticket-print space-y-4 text-black">
            <p>
              {ticket.museum} · {formatVisitDate(ticket.date)} · {ticket.time}
            </p>
            <p className="text-sm">
              {ticket.adults} người lớn · {ticket.children} trẻ em
            </p>
            <EntryQr value={ticket.code} />
            <p className="break-all font-mono">{ticket.code}</p>
            <p className="text-sm text-stone-600">Mã QR minh họa của SOTA.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="gallery-action" onClick={() => window.print()}>
                In vé mẫu
              </button>
              <button
                type="button"
                className="gallery-action gallery-action-muted"
                onClick={downloadCalendar}
              >
                Tải lịch tham quan
              </button>
            </div>
          </div>
        )}
      </GalleryDialog>
      <GalleryDialog dialogRef={orderDialog} title="Đơn thử nghiệm trên thiết bị">
        {order && (
          <div className="space-y-3 text-black">
            <p className="break-all font-mono">{order.id}</p>
            <ul className="divide-y divide-stone-200">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-3 py-3">
                  <span>
                    {item.name} × {item.qty}
                  </span>
                  <span>{formatPrice(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
            <p className="font-semibold">Tổng mô phỏng · {formatPrice(order.total)}</p>
            <p className="text-sm text-stone-600">
              Người nhận mẫu · {order.name} · {order.address}
            </p>
          </div>
        )}
      </GalleryDialog>
    </section>
  )
}
