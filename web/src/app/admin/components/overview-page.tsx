"use client"

import React, { useState } from "react"
import { formatVND } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import type { OverviewScreenState } from "../admin-api"
import {
  buildOverviewChartSeries,
  formatShortDateVi,
  formatVietnamTimeHHmm,
  type OverviewPeriodMode,
} from "../admin-utils"
import { ErrorRetryBanner } from "./admin-badges"

export function OverviewPage({
  museumId,
  overview,
  mode,
  onModeChange,
  onApply,
  onNavigate,
}: {
  museumId: string
  overview: OverviewScreenState
  mode: OverviewPeriodMode
  onModeChange: (nextMode: OverviewPeriodMode) => void
  onApply: () => void
  onNavigate: (page: "artifact" | "gate" | "order", options?: { orderStatus?: string }) => void
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  const matchesCurrentScope = overview.museumId === museumId && overview.mode === mode
  const activeData = matchesCurrentScope ? overview.data : null
  const activeError = matchesCurrentScope ? overview.error : ""
  const activeUpdatedAt = matchesCurrentScope ? overview.lastUpdatedAt : null
  const isLoading = overview.loading && matchesCurrentScope

  const periodLabel = mode === "day" ? "Hôm nay" : "12 tháng gần nhất"
  const bars = activeData ? buildOverviewChartSeries(mode, activeData, overview.to) : []
  const maxTickets = Math.max(1, ...bars.map((b) => b.tickets))
  const currentHour = Number(formatVietnamTimeHHmm().slice(0, 2))
  const activeBar = bars.find((b) => b.key === hoveredKey) ?? bars[mode === "day" ? currentHour : bars.length - 1] ?? null

  return (
    <div className="space-y-6">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#d6ddd3] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Chế độ thống kê tổng quan"
            className="inline-flex rounded border border-[#d6ddd3] bg-[#f7f6ef] p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              aria-pressed={mode === "day"}
              onClick={() => onModeChange("day")}
              className={cn(
                "cursor-pointer rounded-[3px] px-3 py-1.5 transition-colors",
                mode === "day"
                  ? "bg-[#184c40] text-white"
                  : "text-[#53685f] hover:text-[#202d2a]",
              )}
            >
              Theo ngày
            </button>
            <button
              type="button"
              aria-pressed={mode === "month"}
              onClick={() => onModeChange("month")}
              className={cn(
                "cursor-pointer rounded-[3px] px-3 py-1.5 transition-colors",
                mode === "month"
                  ? "bg-[#184c40] text-white"
                  : "text-[#53685f] hover:text-[#202d2a]",
              )}
            >
              Theo tháng
            </button>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={onApply}
            className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Đang cập nhật…" : "Áp dụng"}
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#53685f]">
          {matchesCurrentScope && overview.from && overview.to && (
            <span className="font-mono">
              {overview.from === overview.to
                ? formatShortDateVi(overview.to)
                : `${formatShortDateVi(overview.from)} – ${formatShortDateVi(overview.to)}`}
            </span>
          )}
          {activeUpdatedAt && (
            <span className="font-medium text-[#184c40]">
              Cập nhật lúc {formatVietnamTimeHHmm(activeUpdatedAt)}
            </span>
          )}
        </div>
      </div>

      {activeError && (
        <ErrorRetryBanner message={activeError} onRetry={onApply} retrying={isLoading} />
      )}

      {isLoading && !activeData && (
        <div
          role="status"
          className="rounded-[6px] border border-[#d6ddd3] bg-white p-6 text-sm text-[#53685f]"
        >
          Đang tải số liệu tổng quan…
        </div>
      )}

      {activeData && (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <article className="rounded-[6px] border border-[#d6ddd3] bg-white p-4 sm:p-5">
              <span className="block text-xs font-semibold text-[#53685f]">
                Vé đã bán · {periodLabel}
              </span>
              <strong className="mt-2 block font-sans text-[clamp(1.45rem,2.4vw,2.35rem)] font-normal lining-nums tabular-nums text-[#202d2a]">
                {activeData.summary.tickets_sold}
              </strong>
            </article>

            <article className="rounded-[6px] border border-[#d6ddd3] bg-white p-4 sm:p-5">
              <span className="block text-xs font-semibold text-[#53685f]">
                Doanh thu vé · {periodLabel}
              </span>
              <strong className="mt-2 block font-sans text-[clamp(1.45rem,2.4vw,2.35rem)] font-normal lining-nums tabular-nums text-[#202d2a]">
                {formatVND(activeData.summary.ticket_revenue)}
              </strong>
            </article>

            <button
              type="button"
              onClick={() => onNavigate("order", { orderStatus: "confirmed" })}
              className="group cursor-pointer rounded-[6px] border border-[#d6ddd3] bg-white p-4 text-left transition-colors hover:border-[#184c40] hover:bg-[#f9fbf8] sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#53685f]">
                  Đơn lưu niệm chờ giao
                </span>
                <span className="rounded-full bg-[#dbeafe] px-2 py-0.5 text-[11px] font-semibold text-[#1e40af]">
                  Hiện tại
                </span>
              </div>
              <strong className="mt-2 block font-sans text-[clamp(1.45rem,2.4vw,2.35rem)] font-normal lining-nums tabular-nums text-[#202d2a]">
                {activeData.summary.pending_shop_orders}
              </strong>
              <span className="mt-1 inline-block text-xs font-semibold text-[#184c40] group-hover:underline">
                Mở đơn chờ giao →
              </span>
            </button>
          </div>

          {/* Bar Chart: Vé đã bán */}
          <section
            aria-label="Biểu đồ vé đã bán"
            className="rounded-[6px] border border-[#d6ddd3] bg-white p-4 sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#202d2a]">Vé đã bán</h2>
                <p className="text-xs text-[#53685f]">
                  {mode === "day"
                    ? "Số lượng vé bán theo giờ đặt hôm nay · Giờ Việt Nam"
                    : "Tổng hợp số lượng vé bán theo từng tháng (12 tháng gần nhất)"}
                </p>
              </div>
              {activeBar && (
                <div className="rounded border border-[#e5ebe3] bg-[#f7f6ef] px-3 py-1.5 text-xs text-[#202d2a]">
                  <span className="font-semibold">{activeBar.fullLabel}:</span>{" "}
                  <span className="font-mono font-bold text-[#184c40]">
                    {activeBar.tickets} vé
                  </span>
                  {activeBar.revenue > 0 && (
                    <span className="text-[#53685f]"> · {formatVND(activeBar.revenue)}</span>
                  )}
                </div>
              )}
            </div>

            <div className="overflow-x-auto pb-1">
              <div
                className={cn(
                  "flex h-48 items-end gap-1 border-b border-[#d6ddd3] pt-6",
                  mode === "day" ? "min-w-[560px]" : "min-w-[420px]",
                )}
              >
                {bars.map((bar, index) => {
                  const pct = bar.tickets > 0 ? Math.max(6, Math.round((bar.tickets / maxTickets) * 100)) : 0
                  const showLabel =
                    mode === "month" || index === bars.length - 1 || index % 3 === 0
                  const isSelected = activeBar?.key === bar.key

                  return (
                    <div
                      key={bar.key}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredKey(bar.key)}
                        onFocus={() => setHoveredKey(bar.key)}
                        onClick={() => setHoveredKey(bar.key)}
                        aria-label={`${bar.fullLabel}: ${bar.tickets} vé`}
                        title={`${bar.fullLabel}: ${bar.tickets} vé`}
                        className="group relative flex h-full w-full cursor-pointer items-end justify-center px-0.5 focus:outline-none"
                      >
                        <span
                          className={cn(
                            "w-full rounded-t-[2px] transition-colors",
                            bar.tickets === 0
                              ? "h-[2px] bg-[#e2e8e1]"
                              : isSelected
                              ? "bg-[#184c40]"
                              : "bg-[#51836e] group-hover:bg-[#184c40]",
                          )}
                          style={bar.tickets > 0 ? { height: `${pct}%` } : undefined}
                        />
                      </button>
                      <span className="mt-1.5 h-4 text-[10px] font-mono text-[#53685f] whitespace-nowrap">
                        {showLabel ? bar.label : ""}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Shortcuts */}
      <div className="space-y-3">
        <h2 className="text-[1.15rem] font-bold text-[#202d2a]">Lối tắt nghiệp vụ</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate("artifact")}
            className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-4 py-3 text-sm font-semibold text-[#184c40] hover:bg-[#edf2eb]"
          >
            Hiện vật →
          </button>
          <button
            type="button"
            onClick={() => onNavigate("gate")}
            className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-4 py-3 text-sm font-semibold text-[#184c40] hover:bg-[#edf2eb]"
          >
            Soát vé →
          </button>
          <button
            type="button"
            onClick={() => onNavigate("order", { orderStatus: "confirmed" })}
            className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-4 py-3 text-sm font-semibold text-[#184c40] hover:bg-[#edf2eb]"
          >
            Đơn hàng →
          </button>
        </div>
      </div>
    </div>
  )
}

