"use client"

import { formatVND } from "@/lib/mock-data"
import { useState } from "react"
import type { AdminBackendStore, ConnectedOrder } from "../admin-api"
import {
  formatShortDateVi,
  formatVietnamDateTime,
  getAdminOrderStatusLabel,
  getVietnamDateKey,
  translateAdminError,
} from "../admin-utils"
import { StatusPill } from "./admin-badges"

export function OrderDetailModal({
  museumId,
  order,
  store,
  onClose,
  onUpdated,
  onRefreshOrder,
}: {
  museumId: string
  order: ConnectedOrder
  store: AdminBackendStore
  onClose: () => void
  onUpdated: (message: string) => void
  onRefreshOrder: (order: ConnectedOrder) => void
}) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [busy, setBusy] = useState(false)
  const [modalError, setModalError] = useState("")

  const todayVn = getVietnamDateKey(0)
  const canCancel = order.status === "confirmed" && (order.kind === "shop" || order.visit > todayVn)
  const nextShopStatus =
    order.kind === "shop" && order.paid
      ? ((
          { confirmed: "shipped", shipped: "completed" } as Record<string, "shipped" | "completed">
        )[order.status] ?? "")
      : ""

  const orderCodeDisplay = order.invoiceNumber ? `${order.id} (${order.invoiceNumber})` : order.id

  const handleAction = async (targetStatus: string) => {
    if (busy) return
    setBusy(true)
    setModalError("")
    try {
      const confirmedStatus = await store.advance(museumId, order.id, order.kind, targetStatus)
      onUpdated(
        `Đã cập nhật trạng thái đơn sang ${getAdminOrderStatusLabel(confirmedStatus, order.kind)}.`
      )
    } catch (err) {
      setModalError(translateAdminError(err, "order"))
      setConfirmCancel(false)
      try {
        const latest = await store.loadOrderDetail(museumId, order.id, order.kind)
        onRefreshOrder(latest)
      } catch {
        // Store already reloaded the list on stale transition errors.
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#162b25]/50 p-4"
    >
      <div className="max-h-full w-full max-w-[540px] space-y-4 overflow-y-auto overscroll-contain rounded-[8px] border border-[#d6ddd3] bg-white p-4 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#53685f]">
              {order.kind === "ticket" ? "Chi tiết đơn vé" : "Chi tiết đơn lưu niệm"}
            </p>
            <h2
              id="order-detail-title"
              className="font-mono text-base font-bold text-[#202d2a] break-all"
            >
              {order.id}
            </h2>
          </div>
          <StatusPill status={order.status} kind={order.kind} />
        </div>

        <div className="space-y-2 rounded border border-[#e5ebe3] bg-[#fcfbf9] p-3.5 text-sm text-[#202d2a]">
          {order.lines.length > 0 ? (
            <div className="space-y-1 border-b border-[#e5ebe3] pb-2">
              {order.lines.map((line) => (
                <div key={line.id} className="flex items-baseline justify-between gap-2 text-xs">
                  <span>
                    {line.name} × {line.quantity} ({formatVND(Number(line.price))})
                  </span>
                  <span className="font-mono font-semibold">{formatVND(Number(line.total))}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#53685f]">Không có dòng chi tiết sản phẩm.</p>
          )}

          {order.kind === "ticket" ? (
            <div className="space-y-1 text-xs text-[#53685f]">
              {order.code && (
                <p>
                  Mã vào cửa: <strong className="font-mono text-[#202d2a]">{order.code}</strong>
                </p>
              )}
              <p>
                Ngày tham quan:{" "}
                <strong className="text-[#202d2a]">{formatShortDateVi(order.visit)}</strong> · Khung
                giờ: <strong className="text-[#202d2a]">{order.slot}</strong>
              </p>
              {order.createdAt && (
                <p>
                  Thời điểm đặt vé:{" "}
                  <strong className="text-[#202d2a]">
                    {formatVietnamDateTime(order.createdAt)}
                  </strong>
                </p>
              )}
              {order.usedAt && (
                <p className="font-medium text-[#184c40]">
                  Đã soát lúc: {formatVietnamDateTime(order.usedAt)}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-1 text-xs text-[#53685f]">
              <p>Phí giao hàng: {formatVND(order.fee)}</p>
              {order.shipping && (
                <p className="text-[#202d2a]">
                  <span className="font-semibold text-[#53685f]">Người nhận: </span>
                  {order.shipping}
                </p>
              )}
              {order.createdAt && <p>Thời điểm đặt: {formatVietnamDateTime(order.createdAt)}</p>}
            </div>
          )}

          <div className="flex items-baseline justify-between border-t border-[#e5ebe3] pt-2 text-sm font-semibold">
            <span>{order.paid ? "Đã thanh toán" : "Chưa thanh toán"}</span>
            <span className="font-mono">{formatVND(Number(order.total))}</span>
          </div>

          {order.invoiceNumber && (
            <p className="text-xs text-[#53685f]">Hóa đơn chỉ đọc · {order.invoiceNumber}</p>
          )}
        </div>

        {modalError && (
          <div
            role="alert"
            className="rounded border border-[#fecaca] bg-[#fef2f2] p-3 text-xs font-semibold text-[#991b1b]"
          >
            {modalError}
          </div>
        )}

        {confirmCancel ? (
          <div className="space-y-3 rounded border border-[#fecaca] bg-[#fef2f2] p-4 text-xs text-[#202d2a]">
            <p className="font-bold text-[#991b1b]">Xác nhận hủy đơn {orderCodeDisplay}</p>
            <p className="text-[#53685f]">
              {order.kind === "shop"
                ? `Bạn có chắc muốn hủy đơn ${orderCodeDisplay}? Hệ thống sẽ chuyển đơn sang trạng thái Đã hủy và hoàn tồn kho cho các sản phẩm trong đơn.`
                : `Bạn có chắc muốn hủy đơn vé ${orderCodeDisplay}?`}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmCancel(false)}
                className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 font-semibold text-[#53685f]"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleAction("cancelled")}
                className="cursor-pointer rounded bg-[#991b1b] px-4 py-1.5 font-semibold text-white hover:bg-[#7f1d1d] disabled:opacity-60"
              >
                {busy ? "Đang hủy…" : "Xác nhận hủy đơn"}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#d6ddd3] pt-3">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
            >
              Đóng
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {canCancel && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setModalError("")
                    setConfirmCancel(true)
                  }}
                  className="cursor-pointer rounded border border-[#fecaca] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#991b1b] hover:bg-[#fee2e2]"
                >
                  Hủy đơn
                </button>
              )}

              {nextShopStatus && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleAction(nextShopStatus)}
                  className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:opacity-60"
                >
                  {busy
                    ? "Đang cập nhật…"
                    : `Chuyển sang ${getAdminOrderStatusLabel(nextShopStatus, "shop")}`}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
