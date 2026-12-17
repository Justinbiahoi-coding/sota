"use client"

import React from "react"
import type { AdminReportKind } from "@/lib/api/types"
import { formatVND } from "@/lib/mock-data"
import type { ReportScreenState } from "../admin-api"
import {
  buildReportDailyChartSeries,
  buildTicketTypeBreakdown,
  formatShortDateVi,
  formatVietnamDateTime,
} from "../admin-utils"
import { ErrorRetryBanner, PaginationBar } from "./admin-badges"
import { PieChartCard, VerticalBarChart } from "./admin-charts"

const reports = [
  { kind: "ticket", label: "Doanh thu vé" },
  { kind: "shop", label: "Doanh thu lưu niệm" },
] as const

function ReportBars({
  title,
  points,
}: {
  title: string
  points: { id: string; label: string; value: number; display: string }[]
}) {
  const max = points.reduce((highest, point) => Math.max(highest, point.value), 1)

  return (
    <section className="rounded border border-[#d6ddd3] bg-white p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {points.length ? (
        <ul className="grid gap-2 text-xs">
          {points.map((point) => (
            <li
              key={point.id}
              className="grid grid-cols-[minmax(5rem,1fr)_minmax(2rem,3fr)_auto] items-center gap-3"
            >
              <span>{point.label}</span>
              <span aria-hidden="true" className="h-2 rounded bg-[#edf2eb]">
                <span
                  className="block h-full rounded bg-[#51836e]"
                  style={{ width: `${(100 * point.value) / max}%` }}
                />
              </span>
              <span className="text-right tabular-nums">{point.display}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#53685f]">Chưa có giao dịch trong khoảng ngày này.</p>
      )}
    </section>
  )
}

export function ReportPageView({
  museumId,
  reportState,
  from,
  to,
  kind,
  onKindChange,
  onFromChange,
  onToChange,
  onApply,
  onPageChange,
}: {
  museumId: string
  reportState: ReportScreenState
  from: string
  to: string
  kind: AdminReportKind
  onKindChange: (kind: AdminReportKind) => void
  onFromChange: (from: string) => void
  onToChange: (to: string) => void
  onApply: () => void
  onPageChange: (offset: number) => void
}) {
  const matchesScope = reportState.museumId === museumId
  const isLoading = matchesScope && reportState.loading
  const loadError = matchesScope ? reportState.error : ""
  const data = matchesScope && reportState.data?.kind === kind ? reportState.data : null
  const reportLabel = reports.find((report) => report.kind === kind)?.label

  const ticketDailyBars =
    data?.kind === "ticket"
      ? buildReportDailyChartSeries(data.from, data.to, data.daily)
      : []

  const ticketTypeBreakdown =
    data?.kind === "ticket"
      ? reportState.ticketTypeBreakdown.length > 0
        ? reportState.ticketTypeBreakdown
        : buildTicketTypeBreakdown(data.by_type, data.rows)
      : []

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Loại báo cáo" className="flex flex-wrap gap-2">
        {reports.map((report) => (
          <button
            key={report.kind}
            type="button"
            aria-pressed={kind === report.kind}
            onClick={() => onKindChange(report.kind)}
            className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-2 text-sm font-semibold aria-pressed:bg-[#184c40] aria-pressed:text-white"
          >
            {report.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          onApply()
        }}
        className="flex flex-wrap items-end gap-3 rounded border border-[#d6ddd3] bg-white p-4"
      >
        <label className="grid gap-1 text-xs font-semibold text-[#53685f]">
          <span>Từ ngày</span>
          <input
            type="date"
            value={from}
            onChange={(event) => onFromChange(event.target.value)}
            required
            className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-[#202d2a]"
          />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-[#53685f]">
          <span>Đến ngày</span>
          <input
            type="date"
            value={to}
            onChange={(event) => onToChange(event.target.value)}
            required
            className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-[#202d2a]"
          />
        </label>
        <button
          type="submit"
          disabled={isLoading}
          className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
        >
          Áp dụng
        </button>
      </form>

      {loadError && <ErrorRetryBanner message={loadError} onRetry={onApply} retrying={isLoading} />}
      {isLoading && (
        <p role="status" className="text-sm text-[#53685f]">
          Đang tải thống kê…
        </p>
      )}

      {data && (
        <>
          <div className="flex flex-wrap gap-x-10 gap-y-3 rounded border border-[#d6ddd3] bg-white p-4">
            <div>
              <p className="text-sm text-[#53685f]">{reportLabel}</p>
              <p className="text-2xl tabular-nums">{formatVND(Number(data.revenue))}</p>
            </div>
            <div>
              <p className="text-sm text-[#53685f]">
                {data.kind === "ticket" ? "Vé đã bán" : "Đơn đã giao và thanh toán"}
              </p>
              <p className="text-2xl tabular-nums">
                {data.kind === "ticket" ? data.tickets_sold : data.total}
              </p>
            </div>
            <p className="self-end text-xs text-[#53685f]">
              {formatShortDateVi(data.from)} – {formatShortDateVi(data.to)} · Giờ Việt Nam
            </p>
          </div>

          {data.kind === "shop" && data.missing_delivery_date > 0 && (
            <p className="text-sm text-[#77531c]">
              Thiếu ngày giao · {data.missing_delivery_date} đơn cũ chưa được phân vào kỳ.
            </p>
          )}

          {data.kind === "ticket" ? (
            <>
              <VerticalBarChart
                ariaLabel="Biểu đồ doanh thu vé theo ngày"
                title="Doanh thu theo ngày đặt"
                subtitle={`${formatShortDateVi(data.from)} – ${formatShortDateVi(data.to)} · Giờ Việt Nam`}
                bars={ticketDailyBars.map((bar) => ({
                  key: bar.key,
                  label: bar.label,
                  fullLabel: bar.fullLabel,
                  value: bar.revenue,
                  primaryDisplay: formatVND(bar.revenue),
                  ariaLabel: `${bar.fullLabel}: ${formatVND(bar.revenue)}`,
                }))}
                labelStep={Math.max(1, Math.ceil(ticketDailyBars.length / 8))}
                minWidthClass={ticketDailyBars.length > 20 ? "min-w-[560px]" : "min-w-[360px]"}
              />

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <PieChartCard
                  ariaLabel="Biểu đồ tròn so sánh số lượng loại vé"
                  title="Số vé bán theo loại"
                  subtitle="So sánh số lượng giữa các loại vé"
                  slices={data.by_type.map((type) => ({
                    id: type.id,
                    label: type.name,
                    value: type.quantity,
                    display: `${type.quantity} vé`,
                  }))}
                  totalLabel="Tổng vé"
                  totalDisplay={`${data.tickets_sold} vé`}
                />

                <PieChartCard
                  ariaLabel="Biểu đồ tròn so sánh doanh thu giữa các loại vé"
                  title="Doanh thu theo loại vé"
                  subtitle="So sánh doanh thu giữa các loại vé"
                  slices={ticketTypeBreakdown.map((type) => ({
                    id: type.id,
                    label: type.name,
                    value: type.revenue,
                    display: formatVND(type.revenue),
                  }))}
                  totalLabel="Tổng doanh thu"
                  totalDisplay={formatVND(Number(data.revenue))}
                />
              </div>
            </>
          ) : (
            <ReportBars
              title="Tiền hàng theo ngày giao xong"
              points={data.daily.map(({ date, revenue }) => ({
                id: date,
                label: formatShortDateVi(date),
                value: Number(revenue),
                display: formatVND(Number(revenue)),
              }))}
            />
          )}

          {data.rows.length > 0 && (
            <div className="space-y-3 rounded border border-[#d6ddd3] bg-white p-4">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm [&_td]:p-2 [&_th]:p-2">
                  <caption className="pb-2 text-left font-semibold">Chi tiết giao dịch</caption>
                  <thead className="border-b border-[#d6ddd3] text-xs text-[#53685f]">
                    {data.kind === "ticket" ? (
                      <tr>
                        <th>Đặt vé lúc</th>
                        <th>Loại vé</th>
                        <th>Số vé</th>
                        <th>Tiền vé</th>
                      </tr>
                    ) : (
                      <tr>
                        <th>Mã đơn hàng</th>
                        <th>Giao xong lúc</th>
                        <th>Tiền hàng</th>
                        <th>Phí giao hàng</th>
                      </tr>
                    )}
                  </thead>
                  <tbody className="divide-y divide-[#d6ddd3]">
                    {data.kind === "ticket"
                      ? data.rows.map((row) => (
                          <tr key={row.id}>
                            <td>{formatVietnamDateTime(row.created_at)}</td>
                            <td>{row.ticket_type_name}</td>
                            <td>{row.quantity}</td>
                            <td>{formatVND(Number(row.line_total))}</td>
                          </tr>
                        ))
                      : data.rows.map((row) => (
                          <tr key={row.id}>
                            <td className="font-mono text-xs">{row.id}</td>
                            <td>{formatVietnamDateTime(row.completed_at)}</td>
                            <td>{formatVND(Number(row.subtotal))}</td>
                            <td>{formatVND(Number(row.shipping_fee))}</td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                total={data.total}
                limit={data.limit}
                offset={data.offset}
                onPageChange={onPageChange}
                noun={data.kind === "ticket" ? "dòng vé" : "đơn hàng"}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
