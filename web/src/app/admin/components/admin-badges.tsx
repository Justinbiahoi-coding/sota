"use client"
import { cn } from "@/lib/utils"
import { getAdminOrderStatusLabel } from "../admin-utils"

export function StatusPill({
  status,
  kind = "catalog",
}: {
  status: string
  kind?: "ticket" | "shop" | "catalog"
}) {
  const label = getAdminOrderStatusLabel(status, kind)
  let style = "bg-[#e6eee5] text-[#32583d]"
  if (status === "draft" || status === "pending") {
    style = "bg-[#f6ead0] text-[#694a10]"
  } else if (
    status === "archived" ||
    status === "cancelled" ||
    status === "used" ||
    status === "unavailable"
  ) {
    style = "bg-[#ececea] text-[#4d504c]"
  } else if (status === "confirmed" || status === "shipped") {
    style = "bg-[#dbeafe] text-[#1e40af]"
  }
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-[13px] font-medium tracking-normal whitespace-nowrap",
        style
      )}
    >
      {label}
    </span>
  )
}

export function ErrorRetryBanner({
  message,
  onRetry,
  retrying = false,
}: {
  message: string
  onRetry?: () => void
  retrying?: boolean
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-xs text-[#991b1b]"
    >
      <span className="font-medium">{message}</span>
      {onRetry && (
        <button
          type="button"
          disabled={retrying}
          onClick={onRetry}
          className="cursor-pointer rounded border border-[#fca5a5] bg-white px-3 py-1 font-semibold text-[#991b1b] hover:bg-[#fee2e2] disabled:opacity-50"
        >
          {retrying ? "Đang thử lại…" : "Thử lại"}
        </button>
      )}
    </div>
  )
}

export function PaginationBar({
  total,
  limit,
  offset,
  onPageChange,
  disabled = false,
  noun = "mục",
}: {
  total: number
  limit: number
  offset: number
  onPageChange: (nextOffset: number) => void
  disabled?: boolean
  noun?: string
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const currentPage = Math.min(totalPages, Math.floor(offset / limit) + 1)

  if (total <= limit && offset === 0) {
    return (
      <p className="text-xs text-[#53685f]">
        Hiển thị {total} {noun}
      </p>
    )
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d6ddd3] pt-3 text-xs text-[#53685f]">
      <span>
        Trang <strong className="text-[#202d2a]">{currentPage}</strong> / {totalPages} · Tổng{" "}
        {total} {noun}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={disabled || currentPage <= 1}
          onClick={() => onPageChange(Math.max(0, offset - limit))}
          className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 font-semibold text-[#184c40] hover:bg-[#edf2eb] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Trang trước
        </button>
        <button
          type="button"
          disabled={disabled || currentPage >= totalPages}
          onClick={() => onPageChange(offset + limit)}
          className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 font-semibold text-[#184c40] hover:bg-[#edf2eb] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Trang sau
        </button>
      </div>
    </div>
  )
}
