"use client"

import React, { useState } from "react"
import { cn } from "@/lib/utils"

export interface VerticalBarItem {
  key: string
  label: string
  fullLabel: string
  value: number
  primaryDisplay: string
  secondaryDisplay?: string
  ariaLabel?: string
}

export interface PieSliceItem {
  id: string
  label: string
  value: number
  display: string
}

const PIE_COLORS = [
  "#184c40",
  "#51836e",
  "#bb763c",
  "#2c6e8a",
  "#7a5c8d",
  "#c95d4b",
  "#5c6f68",
]

function formatPercentVi(part: number, total: number): string {
  if (total <= 0 || part <= 0) return "0%"
  const pct = (part / total) * 100
  return `${pct.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`
}

export function VerticalBarChart({
  ariaLabel,
  title,
  subtitle,
  bars,
  defaultSelectedIndex,
  showAllLabels = false,
  labelStep = 1,
  minWidthClass = "min-w-[560px]",
  emptyMessage = "Chưa có giao dịch trong khoảng ngày này.",
}: {
  ariaLabel: string
  title: string
  subtitle?: string
  bars: VerticalBarItem[]
  defaultSelectedIndex?: number
  showAllLabels?: boolean
  labelStep?: number
  minWidthClass?: string
  emptyMessage?: string
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const maxVal = Math.max(1, ...bars.map((b) => b.value))
  const fallbackIdx =
    defaultSelectedIndex !== undefined && bars[defaultSelectedIndex]
      ? defaultSelectedIndex
      : bars.length - 1
  const activeBar = bars.find((b) => b.key === hoveredKey) ?? bars[fallbackIdx] ?? null

  return (
    <section
      aria-label={ariaLabel}
      className="rounded-[6px] border border-[#d6ddd3] bg-white p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#202d2a]">{title}</h2>
          {subtitle && <p className="text-xs text-[#53685f]">{subtitle}</p>}
        </div>
        {activeBar && (
          <div className="rounded border border-[#e5ebe3] bg-[#f7f6ef] px-3 py-1.5 text-xs text-[#202d2a]">
            <span className="font-semibold">{activeBar.fullLabel}:</span>{" "}
            <span className="font-mono font-bold text-[#184c40]">
              {activeBar.primaryDisplay}
            </span>
            {activeBar.secondaryDisplay && (
              <span className="text-[#53685f]"> · {activeBar.secondaryDisplay}</span>
            )}
          </div>
        )}
      </div>

      {bars.length > 0 ? (
        <div className="overflow-x-auto pb-1">
          <div
            className={cn(
              "flex h-48 items-end gap-1 border-b border-[#d6ddd3] pt-6",
              minWidthClass,
            )}
          >
            {bars.map((bar, index) => {
              const pct =
                bar.value > 0 ? Math.max(6, Math.round((bar.value / maxVal) * 100)) : 0
              const showLabel =
                showAllLabels ||
                index === bars.length - 1 ||
                (labelStep > 0 && index % labelStep === 0)
              const isSelected = activeBar?.key === bar.key
              const labelText = bar.ariaLabel ?? `${bar.fullLabel}: ${bar.primaryDisplay}`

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
                    aria-label={labelText}
                    title={labelText}
                    className="group relative flex h-full w-full cursor-pointer items-end justify-center px-0.5 focus:outline-none"
                  >
                    <span
                      className={cn(
                        "w-full rounded-t-[2px] transition-colors",
                        bar.value === 0
                          ? "h-[2px] bg-[#e2e8e1]"
                          : isSelected
                          ? "bg-[#184c40]"
                          : "bg-[#51836e] group-hover:bg-[#184c40]",
                      )}
                      style={bar.value > 0 ? { height: `${pct}%` } : undefined}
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
      ) : (
        <p className="text-sm text-[#53685f]">{emptyMessage}</p>
      )}
    </section>
  )
}

export function PieChartCard({
  title,
  subtitle,
  ariaLabel,
  slices,
  totalLabel,
  totalDisplay,
  emptyMessage = "Chưa có giao dịch trong khoảng ngày này.",
}: {
  title: string
  subtitle?: string
  ariaLabel: string
  slices: PieSliceItem[]
  totalLabel: string
  totalDisplay: string
  emptyMessage?: string
}) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const coloredSlices = slices.map((slice, index) => ({
    ...slice,
    value: Math.max(0, slice.value),
    color: PIE_COLORS[index % PIE_COLORS.length],
  }))
  const total = coloredSlices.reduce((sum, s) => sum + s.value, 0)
  const positiveSlices = coloredSlices.filter((s) => s.value > 0)
  const activeSlice = coloredSlices.find((s) => s.id === activeId) ?? null

  const cx = 90
  const cy = 90
  const r = 78

  const arcs = (() => {
    let angle = -Math.PI / 2
    return positiveSlices.map((slice) => {
      const fraction = slice.value / total
      const startAngle = angle
      const sweep = fraction * 2 * Math.PI
      const endAngle = startAngle + sweep
      angle = endAngle

      const x1 = cx + r * Math.cos(startAngle)
      const y1 = cy + r * Math.sin(startAngle)
      const x2 = cx + r * Math.cos(endAngle)
      const y2 = cy + r * Math.sin(endAngle)
      const largeArc = fraction > 0.5 ? 1 : 0

      return {
        ...slice,
        fraction,
        d: `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
      }
    })
  })()

  return (
    <section
      aria-label={ariaLabel}
      className="flex flex-col justify-between rounded-[6px] border border-[#d6ddd3] bg-white p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#202d2a]">{title}</h2>
          {subtitle && <p className="text-xs text-[#53685f]">{subtitle}</p>}
        </div>
        {total > 0 && (
          <div className="rounded border border-[#e5ebe3] bg-[#f7f6ef] px-2.5 py-1 text-xs text-[#202d2a]">
            {activeSlice ? (
              <>
                <span className="font-semibold">{activeSlice.label}:</span>{" "}
                <span className="font-mono font-bold text-[#184c40]">
                  {activeSlice.display}
                </span>{" "}
                <span className="text-[#53685f]">
                  ({formatPercentVi(activeSlice.value, total)})
                </span>
              </>
            ) : (
              <>
                <span className="font-semibold">{totalLabel}:</span>{" "}
                <span className="font-mono font-bold text-[#184c40]">{totalDisplay}</span>
              </>
            )}
          </div>
        )}
      </div>

      {total > 0 ? (
        <div className="flex flex-wrap items-center gap-6">
          <div className="mx-auto shrink-0 sm:mx-0">
            <svg
              viewBox="0 0 180 180"
              role="img"
              aria-label={ariaLabel}
              className="h-44 w-44 overflow-visible"
            >
              {positiveSlices.length === 1 ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={positiveSlices[0].color}
                  stroke="#ffffff"
                  strokeWidth={2}
                  aria-label={`${positiveSlices[0].label}: ${positiveSlices[0].display} (100%)`}
                  onMouseEnter={() => setActiveId(positiveSlices[0].id)}
                  onMouseLeave={() => setActiveId(null)}
                  onClick={() =>
                    setActiveId((prev) =>
                      prev === positiveSlices[0].id ? null : positiveSlices[0].id,
                    )
                  }
                  className="cursor-pointer transition-opacity"
                />
              ) : (
                arcs.map((arc) => {
                  const isDimmed = activeId !== null && activeId !== arc.id
                  const pctText = formatPercentVi(arc.value, total)
                  return (
                    <path
                      key={arc.id}
                      d={arc.d}
                      fill={arc.color}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                      opacity={isDimmed ? 0.55 : 1}
                      aria-label={`${arc.label}: ${arc.display} (${pctText})`}
                      onMouseEnter={() => setActiveId(arc.id)}
                      onMouseLeave={() => setActiveId(null)}
                      onClick={() =>
                        setActiveId((prev) => (prev === arc.id ? null : arc.id))
                      }
                      className="cursor-pointer transition-opacity"
                    />
                  )
                })
              )}
            </svg>
          </div>

          <ul className="min-w-[200px] flex-1 space-y-1.5 text-xs">
            {coloredSlices.map((slice) => {
              const isSelected = activeId === slice.id
              const pctText = formatPercentVi(slice.value, total)
              return (
                <li key={slice.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveId(slice.id)}
                    onMouseLeave={() => setActiveId(null)}
                    onFocus={() => setActiveId(slice.id)}
                    onBlur={() => setActiveId(null)}
                    onClick={() =>
                      setActiveId((prev) => (prev === slice.id ? null : slice.id))
                    }
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 rounded px-2 py-1.5 text-left transition-colors",
                      isSelected ? "bg-[#edf2eb]" : "hover:bg-[#f7f6ef]",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate font-medium text-[#202d2a]">
                        {slice.label}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-[#202d2a]">
                      {slice.display}{" "}
                      <span className="text-[#53685f]">({pctText})</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-[#53685f]">{emptyMessage}</p>
      )}
    </section>
  )
}

