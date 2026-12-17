"use client"

import React from "react"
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
import { VerticalBarChart } from "./admin-charts"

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
  const matchesCurrentScope = overview.museumId === museumId && overview.mode === mode
  const activeData = matchesCurrentScope ? overview.data : null
  const activeError = matchesCurrentScope ? overview.error : ""
  const activeUpdatedAt = matchesCurrentScope ? overview.lastUpdatedAt : null
  const isLoading = overview.loading && matchesCurrentScope

  const periodLabel = mode === "day" ? "Hôm nay" : "12 tháng gần nhất"
  const bars = activeData ? buildOverviewChartSeries(mode, activeData, overview.to) : []
  const currentHour = Number(formatVietnamTimeHHmm().slice(0, 2))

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

          <VerticalBarChart
            ariaLabel="Biểu đồ vé đã bán"
            title="Vé đã bán"
            subtitle={
              mode === "day"
                ? "Số lượng vé bán theo giờ đặt hôm nay · Giờ Việt Nam"
                : "Tổng hợp số lượng vé bán theo từng tháng (12 tháng gần nhất)"
            }
            bars={bars.map((bar) => ({
              key: bar.key,
              label: bar.label,
              fullLabel: bar.fullLabel,
              value: bar.tickets,
              primaryDisplay: `${bar.tickets} vé`,
              secondaryDisplay: bar.revenue > 0 ? formatVND(bar.revenue) : undefined,
              ariaLabel: `${bar.fullLabel}: ${bar.tickets} vé`,
            }))}
            defaultSelectedIndex={mode === "day" ? currentHour : bars.length - 1}
            showAllLabels={mode === "month"}
            labelStep={3}
            minWidthClass={mode === "day" ? "min-w-[560px]" : "min-w-[420px]"}
          />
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
