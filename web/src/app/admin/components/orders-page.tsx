"use client"

import React from "react"
import { formatVND } from "@/lib/mock-data"
import type { ConnectedOrder, ShopOrdersState } from "../admin-api"
import { formatVietnamDateTime } from "../admin-utils"
import { ErrorRetryBanner, PaginationBar, StatusPill } from "./admin-badges"

export function OrdersPageView({
  museumId,
  ordersState,
  statusFilter,
  onStatusFilterChange,
  onPageChange,
  onRetry,
  onOpenDetail,
}: {
  museumId: string
  ordersState: ShopOrdersState
  statusFilter: string
  onStatusFilterChange: (nextStatus: string) => void
  onPageChange: (nextOffset: number) => void
  onRetry: () => void
  onOpenDetail: (order: ConnectedOrder) => void
}) {
  const matchesScope = ordersState.museumId === museumId
  const isLoading = matchesScope && ordersState.loading
  const loadError = matchesScope ? ordersState.error : ""
  const rows = matchesScope ? ordersState.rows : []
  const total = matchesScope ? ordersState.total : 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-[6px] border border-[#d6ddd3] bg-white p-4">
        <label className="grid gap-1 text-xs font-semibold text-[#53685f]">
          <span>Trạng thái đơn hàng</span>
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-xs text-[#202d2a]"
          >
            <option value="confirmed">Chờ giao</option>
            <option value="shipped">Đang giao</option>
            <option value="completed">Đã giao</option>
            <option value="cancelled">Đã hủy</option>
            <option value="pending">Chờ thanh toán</option>
            <option value="">Tất cả</option>
          </select>
        </label>

        <p className="text-xs text-[#53685f]">
          {total > 0 ? `${total} đơn hàng` : "Đơn lưu niệm theo bảo tàng"}
        </p>
      </div>

      {loadError && (
        <ErrorRetryBanner message={loadError} onRetry={onRetry} retrying={isLoading} />
      )}

      {isLoading && !rows.length && (
        <div
          role="status"
          className="rounded-[6px] border border-[#d6ddd3] bg-white p-6 text-sm text-[#53685f]"
        >
          Đang tải danh sách đơn lưu niệm…
        </div>
      )}

      <div className="space-y-3">
        {rows.map((o) => (
          <article
            key={o.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#d6ddd3] bg-white p-4"
          >
            <div className="min-w-[180px] flex-1 space-y-1">
              <h3 className="font-mono text-sm font-bold text-[#202d2a] break-all">{o.id}</h3>
              <p className="text-xs text-[#53685f]">
                {[
                  o.shipping,
                  formatVietnamDateTime(o.createdAt),
                  formatVND(Number(o.total)),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <StatusPill status={o.status} kind="shop" />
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
          Không có đơn hàng phù hợp.
        </p>
      )}

      {total > 0 && (
        <PaginationBar
          total={total}
          limit={ordersState.limit}
          offset={ordersState.offset}
          onPageChange={onPageChange}
          disabled={isLoading}
          noun="đơn hàng"
        />
      )}
    </div>
  )
}

