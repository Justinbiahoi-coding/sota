"use client"

import { formatVND } from "@/lib/mock-data"
import { useState } from "react"
import type { AdminBackendStore, ConnectedOrder, GateOrdersState } from "../admin-api"
import {
  formatShortDateVi,
  formatVietnamDateTime,
  getVietnamDateKey,
  translateAdminError,
} from "../admin-utils"
import { ErrorRetryBanner, PaginationBar, StatusPill } from "./admin-badges"

export function GatePageView({
  museumId,
  gateState,
  visitDate,
  statusFilter,
  onVisitDateChange,
  onStatusFilterChange,
  onPageChange,
  onRetry,
  onOpenDetail,
  onOpenRedeem,
}: {
  museumId: string
  gateState: GateOrdersState
  visitDate: string
  statusFilter: string
  onVisitDateChange: (nextDate: string) => void
  onStatusFilterChange: (nextStatus: string) => void
  onPageChange: (nextOffset: number) => void
  onRetry: () => void
  onOpenDetail: (order: ConnectedOrder) => void
  onOpenRedeem: (prefillCode?: string) => void
}) {
  const todayVn = getVietnamDateKey(0)
  const matchesScope = gateState.museumId === museumId
  const isLoading = matchesScope && gateState.loading
  const loadError = matchesScope ? gateState.error : ""
  const rows = matchesScope ? gateState.rows : []
  const total = matchesScope ? gateState.total : 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-[6px] border border-[#d6ddd3] bg-white p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-xs font-semibold text-[#53685f]">
            <span>Ngày tham quan</span>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => onVisitDateChange(e.target.value)}
              className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-xs text-[#202d2a]"
            />
          </label>

          <button
            type="button"
            onClick={() => onVisitDateChange(todayVn)}
            disabled={visitDate === todayVn && !isLoading}
            className="cursor-pointer rounded border border-[#d6ddd3] bg-[#f7f6ef] px-3 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb] disabled:cursor-default disabled:opacity-60"
          >
            Hôm nay
          </button>

          <label className="grid gap-1 text-xs font-semibold text-[#53685f]">
            <span>Trạng thái</span>
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-xs text-[#202d2a]"
            >
              <option value="">Tất cả</option>
              <option value="confirmed">Đã xác nhận</option>
              <option value="used">Đã sử dụng</option>
              <option value="pending">Chờ thanh toán</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </label>
        </div>

        <p className="text-xs text-[#53685f]">
          Hiển thị ngày{" "}
          <strong className="font-mono text-[#202d2a]">{formatShortDateVi(visitDate)}</strong>
        </p>
      </div>

      {loadError && <ErrorRetryBanner message={loadError} onRetry={onRetry} retrying={isLoading} />}

      {isLoading && !rows.length && (
        <div
          role="status"
          className="rounded-[6px] border border-[#d6ddd3] bg-white p-6 text-sm text-[#53685f]"
        >
          Đang tải danh sách vé tham quan…
        </div>
      )}

      <div className="space-y-3">
        {rows.map((o) => (
          <article
            key={o.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#d6ddd3] bg-white p-4"
          >
            <div className="min-w-[200px] flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-mono text-base font-bold text-[#202d2a]">{o.code || o.id}</h3>
                <span className="font-mono text-xs font-semibold text-[#184c40]">
                  {formatVND(Number(o.total))}
                </span>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#53685f]">
                <span>
                  Thời điểm đặt vé:{" "}
                  <strong className="font-medium text-[#202d2a]">
                    {formatVietnamDateTime(o.createdAt) || o.date}
                  </strong>
                </span>
                <span>
                  Ngày tham quan:{" "}
                  <strong className="font-medium text-[#202d2a]">
                    {formatShortDateVi(o.visit)}
                  </strong>
                </span>
                <span>
                  Khung giờ: <strong className="font-medium text-[#202d2a]">{o.slot}</strong>
                </span>
              </div>

              {o.usedAt && (
                <p className="text-xs font-medium text-[#184c40]">
                  Đã soát lúc: {formatVietnamDateTime(o.usedAt)}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <StatusPill status={o.status} kind="ticket" />
              {o.status === "confirmed" && o.code && (
                <button
                  type="button"
                  onClick={() => onOpenRedeem(o.code)}
                  className="cursor-pointer rounded bg-[#184c40] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34]"
                >
                  Soát vé
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenDetail(o)}
                className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
              >
                Chi tiết
              </button>
            </div>
          </article>
        ))}
      </div>

      {!isLoading && !rows.length && !loadError && (
        <p className="rounded border border-dashed border-[#92a598] p-6 text-center text-sm text-[#53685f]">
          Không có vé tham quan phù hợp trong ngày {formatShortDateVi(visitDate)}.
        </p>
      )}

      {total > 0 && (
        <PaginationBar
          total={total}
          limit={gateState.limit}
          offset={gateState.offset}
          onPageChange={onPageChange}
          disabled={isLoading}
          noun="vé"
        />
      )}
    </div>
  )
}

export function RedeemTicketModal({
  museumId,
  initialCode = "",
  store,
  onClose,
  onRedeemed,
}: {
  museumId: string
  initialCode?: string
  store: AdminBackendStore
  onClose: () => void
  onRedeemed: (result: { entryCode: string; usedAt?: string }) => void
}) {
  const [code, setCode] = useState(initialCode)
  const [submitting, setSubmitting] = useState(false)
  const [modalError, setModalError] = useState("")

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="redeem-ticket-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#162b25]/50 p-4"
    >
      <div className="max-h-full w-full max-w-[480px] overflow-y-auto overscroll-contain rounded-[8px] border border-[#d6ddd3] bg-white p-4 sm:p-7">
        <h2
          id="redeem-ticket-title"
          className="mb-3 font-heading text-[1.85rem] font-normal leading-tight"
        >
          Soát vé vào cửa
        </h2>

        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (submitting) return
            setModalError("")
            setSubmitting(true)
            try {
              const result = await store.redeem(museumId, code)
              onRedeemed({ entryCode: result.entryCode, usedAt: result.usedAt })
            } catch (err) {
              setModalError(translateAdminError(err, "redeem"))
            } finally {
              setSubmitting(false)
            }
          }}
          className="grid gap-3.5"
        >
          <label className="grid gap-1 text-[0.91rem] font-semibold">
            Mã vào cửa
            <input
              name="code"
              type="text"
              required
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                if (modalError) setModalError("")
              }}
              placeholder="SOTA-101"
              className="rounded border border-[#a8b6aa] bg-white px-2.5 py-2 font-mono text-sm uppercase"
            />
          </label>

          {modalError && (
            <div
              role="alert"
              className="rounded border border-[#fecaca] bg-[#fef2f2] p-3 text-xs font-semibold text-[#9c3026]"
            >
              {modalError}
            </div>
          )}

          <footer className="flex items-center justify-end gap-2 border-t border-[#d6ddd3] pt-3">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:opacity-60"
            >
              {submitting ? "Đang kiểm tra…" : "Xác nhận vào cửa"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}
