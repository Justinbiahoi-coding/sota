"use client"

import React from "react"
import { formatVND } from "@/lib/mock-data"
import type { ReportScreenState } from "../admin-api"
import { formatShortDateVi } from "../admin-utils"
import { ErrorRetryBanner } from "./admin-badges"

export function ReportPageView({
  museumId,
  reportState,
  from,
  to,
  onFromChange,
  onToChange,
  onApply,
}: {
  museumId: string
  reportState: ReportScreenState
  from: string
  to: string
  onFromChange: (nextFrom: string) => void
  onToChange: (nextTo: string) => void
  onApply: () => void
}) {
  const matchesScope = reportState.museumId === museumId
  const isLoading = matchesScope && reportState.loading
  const loadError = matchesScope ? reportState.error : ""
  const data = matchesScope ? reportState.data : null

  const rows = data ? [...data.daily].sort((a, b) => a.date.localeCompare(b.date)) : []
  const maxVal = Math.max(1, ...rows.map((r) => r.tickets_sold))

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onApply()
        }}
        className="flex flex-wrap items-end gap-3 rounded-[6px] border border-[#d6ddd3] bg-white p-4"
      >
        <label className="grid gap-1 text-xs font-semibold text-[#53685f]">
          <span>Từ ngày</span>
          <input
            type="date"
            value={from}
            onChange={(e) => onFromChange(e.target.value)}
            required
            className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-xs text-[#202d2a]"
          />
        </label>

        <label className="grid gap-1 text-xs font-semibold text-[#53685f]">
          <span>Đến ngày</span>
          <input
            type="date"
            value={to}
            onChange={(e) => onToChange(e.target.value)}
            required
            className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-xs text-[#202d2a]"
          />
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:opacity-60"
        >
          {isLoading ? "Đang tải…" : "Áp dụng"}
        </button>
      </form>

      <p className="text-xs text-[#53685f]">
        Số liệu thống kê vé do Express tổng hợp theo ngày đặt vé (múi giờ Asia/Ho_Chi_Minh).
      </p>

      {loadError && (
        <ErrorRetryBanner message={loadError} onRetry={onApply} retrying={isLoading} />
      )}

      {isLoading && !data && (
        <div
          role="status"
          className="rounded-[6px] border border-[#d6ddd3] bg-white p-6 text-sm text-[#53685f]"
        >
          Đang tải thống kê…
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <article className="rounded-[6px] border border-[#d6ddd3] bg-white p-4 sm:p-5">
              <span className="block text-xs font-semibold text-[#53685f]">Vé đã bán</span>
              <strong className="mt-2 block font-sans text-[clamp(1.45rem,2.4vw,2.35rem)] font-normal lining-nums tabular-nums text-[#202d2a]">
                {data.summary.tickets_sold}
              </strong>
            </article>
            <article className="rounded-[6px] border border-[#d6ddd3] bg-white p-4 sm:p-5">
              <span className="block text-xs font-semibold text-[#53685f]">Doanh thu vé</span>
              <strong className="mt-2 block font-sans text-[clamp(1.45rem,2.4vw,2.35rem)] font-normal lining-nums tabular-nums text-[#202d2a]">
                {formatVND(data.summary.ticket_revenue)}
              </strong>
            </article>
          </div>

          {rows.length > 0 ? (
            <div className="overflow-x-auto rounded-[6px] border border-[#d6ddd3] bg-white p-4 sm:p-5">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#d6ddd3] text-[#53685f]">
                    <th className="px-3 py-2.5">Ngày</th>
                    <th className="px-3 py-2.5">Số vé</th>
                    <th className="px-3 py-2.5">Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.date} className="border-b border-[#d6ddd3]/60">
                      <td className="px-3 py-2.5 font-mono font-medium">
                        {formatShortDateVi(row.date)}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="w-8 font-mono">{row.tickets_sold}</span>
                          <div
                            className="h-[9px] min-w-[3px] rounded-sm bg-[#51836e]"
                            style={{
                              width: `${Math.round((100 * row.tickets_sold) / maxVal)}px`,
                            }}
                          />
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-mono font-semibold">
                        {formatVND(row.ticket_revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded border border-dashed border-[#92a598] p-6 text-center text-sm text-[#53685f]">
              Chưa có giao dịch trong khoảng ngày này.
            </p>
          )}
        </>
      )}
    </div>
  )
}

