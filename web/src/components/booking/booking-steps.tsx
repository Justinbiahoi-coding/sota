"use client"

import Image from "next/image"
import Link from "next/link"
import { useMemo } from "react"
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react"
import { TIME_SLOTS, type TimeSlot } from "@/lib/api/types"
import {
  buildUpcomingDays,
  isSelectionValid,
  SLOT_META,
  type PassMuseum,
} from "@/lib/booking-utils"
import type { PassReceipt } from "./ticket-pass-preview"

export type BookingTier = {
  id: string
  name: string
  price: number
}

const CROWD_TICKS = ["t1", "t2", "t3", "t4", "t5"] as const

export function MuseumStep({
  options,
  loading,
  selection,
  onSelect,
  onNext,
}: {
  options: PassMuseum[]
  loading: boolean
  selection: string
  onSelect: (slug: string) => void
  onNext: () => void
}) {
  const hasValidSelection = isSelectionValid(options, selection)

  return (
    <div>
      {loading && (
        <p role="status" className="mb-4 font-mono text-xs uppercase tracking-wider text-stone-500">
          Đang đồng bộ danh mục bảo tàng…
        </p>
      )}
      {!loading && options.length === 0 && (
        <p className="mb-4 border border-[#d7d7d7] bg-[#fafafa] p-4 text-sm text-stone-700">
          Hiện chưa có bảo tàng nào mở đặt vé trực tuyến.
        </p>
      )}

      <div className="sota-bk-museum-grid">
        {options.map((museum) => {
          const active = museum.slug === selection
          return (
            <button
              key={museum.slug}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(museum.slug)}
              className="sota-bk-museum-card"
            >
              <div className="sota-bk-museum-thumb">
                <Image
                  src={museum.image}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 100vw, 45vw"
                  className="object-cover"
                />
                {active && (
                  <span className="sota-bk-museum-selected-tag">
                    <Check className="size-3" aria-hidden="true" /> Đã chọn
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="font-heading text-2xl font-semibold leading-tight text-black">
                    {museum.name}
                  </h3>
                  {museum.nameEn !== museum.name && (
                    <p className="mt-1 text-xs text-stone-500">{museum.nameEn}</p>
                  )}
                  <span className="sota-bk-museum-highlights">{museum.highlights}</span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#e5e5e5] pt-2.5 font-mono text-[10px] uppercase tracking-wider text-stone-600">
                  <span>
                    {museum.opens} – {museum.closes}
                  </span>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <div className="sota-bk-museum-actions mt-7 flex items-center justify-end border-t border-[#e5e5e5] pt-5"
        data-ready={hasValidSelection && !loading}>
        <button
          type="button"
          disabled={!hasValidSelection || loading}
          onClick={onNext}
          className="gallery-action sota-bk-btn-primary"
        >
          <span>Chọn ngày và giờ</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export function ScheduleStep({
  today,
  date,
  onDateChange,
  slot,
  onSlotChange,
  hasMuseumId,
  tiersCount,
  priceListLoadedForMuseum,
  priceListFailed,
  onBack,
  onNext,
}: {
  today: string
  date: string
  onDateChange: (nextDate: string) => void
  slot: TimeSlot | null
  onSlotChange: (nextSlot: TimeSlot) => void
  hasMuseumId: boolean
  tiersCount: number
  priceListLoadedForMuseum: boolean
  priceListFailed: boolean
  onBack: () => void
  onNext: () => void
}) {
  const quickDays = useMemo(() => buildUpcomingDays(today, 7), [today])
  const canContinue = Boolean(date && date >= today && slot && tiersCount > 0)

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-black">
            01 · Chọn nhanh 7 ngày tới
          </p>
          <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
            Múi giờ Việt Nam (GMT+7)
          </span>
        </div>

        <div className="sota-bk-day-strip mt-3">
          {quickDays.map((item) => (
            <button
              key={item.iso}
              type="button"
              aria-pressed={date === item.iso}
              onClick={() => onDateChange(item.iso)}
              className="sota-bk-day-btn"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                {item.weekday}
              </span>
              <span className="font-heading text-2xl font-semibold leading-none">
                {item.dayNum}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                {item.monthLabel}
              </span>
            </button>
          ))}
        </div>

        <label className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-stone-700">
          <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            Hoặc chọn ngày khác:
          </span>
          <input
            type="date"
            min={today}
            value={date}
            onChange={(event) => onDateChange(event.target.value)}
            className="h-10 rounded-[2px] border border-[#d7d7d7] bg-white px-3 font-mono text-sm text-black focus:border-black focus:outline-none"
          />
        </label>
      </div>

      <fieldset className="border-t border-[#e5e5e5] pt-6">
        <legend className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-black">
          02 · Chọn khung giờ vào cổng
        </legend>

        <div className="sota-bk-slot-grid">
          {TIME_SLOTS.map((time) => {
            const active = slot === time
            const meta = SLOT_META[time]
            return (
              <button
                key={time}
                type="button"
                aria-pressed={active}
                onClick={() => onSlotChange(time)}
                className="sota-bk-slot-btn"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {time}
                  </span>
                  {active && (
                    <span className="size-2 rounded-full bg-[#c81e1e]" aria-hidden="true" />
                  )}
                </div>

                <span className={active ? "text-xs text-stone-300" : "text-xs text-stone-500"}>
                  {meta.label}
                </span>

                <div
                  className={`sota-bk-crowd-row ${active ? "text-stone-300" : "text-stone-500"}`}
                >
                  <span>Mật độ: {meta.crowdText}</span>
                  <span className="sota-bk-crowd-bars" aria-hidden="true">
                    {CROWD_TICKS.map((tickId, tickIdx) => {
                      const filled = tickIdx < meta.crowdLevel
                      return (
                        <span
                          key={tickId}
                          className="sota-bk-crowd-tick"
                          style={{
                            backgroundColor: filled
                              ? active
                                ? "#c81e1e"
                                : "#000000"
                              : active
                                ? "rgba(255,255,255,0.22)"
                                : "#e5e5e5",
                          }}
                        />
                      )
                    })}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </fieldset>

      {hasMuseumId && tiersCount === 0 && (
        <p
          role="status"
          className="border-l-2 border-[#c81e1e] bg-[#fafafa] px-4 py-3 text-sm text-stone-700"
        >
          {!priceListLoadedForMuseum
            ? "Đang tải biểu giá loại vé từ hệ thống…"
            : priceListFailed
              ? "Chưa tải được bảng vé từ máy chủ. Vui lòng tải lại trang."
              : "Bảo tàng này hiện chưa mở bán loại vé trực tuyến."}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e5e5] pt-5">
        <button type="button" onClick={onBack} className="gallery-action gallery-action-muted sota-bk-btn-secondary">
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Quay lại
        </button>
        <button
          type="button"
          disabled={!canContinue}
          onClick={onNext}
          className="gallery-action sota-bk-btn-primary"
        >
          <span>Chọn loại vé</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export function TierStep({
  tiers,
  quantities,
  hasMuseumId,
  submitting,
  totalTickets,
  error,
  formatTicketPrice,
  onChangeQuantity,
  onBack,
  onConfirm,
}: {
  tiers: BookingTier[]
  quantities: Record<string, number>
  hasMuseumId: boolean
  submitting: boolean
  totalTickets: number
  error: string
  formatTicketPrice: (price: number, live: boolean) => string
  onChangeQuantity: (id: string, nextQty: number) => void
  onBack: () => void
  onConfirm: () => void
}) {
  return (
    <div>
      <ul className="divide-y divide-[#e5e5e5] border-y border-[#e5e5e5]">
        {tiers.map((tier) => {
          const qty = quantities[tier.id] ?? 0
          return (
            <li
              key={tier.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div>
                <p className="font-heading text-2xl font-semibold text-black">{tier.name}</p>
                <p className="mt-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-stone-600">
                  {formatTicketPrice(tier.price, hasMuseumId)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Giảm ${tier.name}`}
                  disabled={!qty || submitting}
                  onClick={() => onChangeQuantity(tier.id, Math.max(0, qty - 1))}
                  className="flex size-9 items-center justify-center border border-black bg-white text-black transition-colors hover:bg-black hover:text-white disabled:border-[#d7d7d7] disabled:text-stone-300 disabled:hover:bg-white"
                >
                  <Minus className="size-3.5" aria-hidden="true" />
                </button>
                <span className="w-8 text-center font-mono text-base font-bold tabular-nums text-black">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label={`Tăng ${tier.name}`}
                  disabled={submitting}
                  onClick={() => onChangeQuantity(tier.id, qty + 1)}
                  className="flex size-9 items-center justify-center border border-black bg-white text-black transition-colors hover:bg-black hover:text-white disabled:opacity-40"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-stone-500">
        {hasMuseumId
          ? "Hệ thống thanh toán mô phỏng · Xuất vé QR ngay lập tức"
          : "Dữ liệu mẫu ngoại tuyến · Xuất vé QR thử nghiệm"}
      </p>

      {error && (
        <p
          role="alert"
          className="mt-4 border border-[#fecaca] border-l-[3px] border-l-[#c81e1e] bg-[#fff8f8] px-4 py-3 text-sm text-rose-900"
        >
          {error}{" "}
          {error.includes("đăng nhập") && (
            <Link
              href="/dang-nhap?next=/dat-ve"
              className="font-semibold text-black underline underline-offset-4 hover:text-[#c81e1e]"
            >
              Đăng nhập ngay →
            </Link>
          )}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e5e5] pt-5">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="gallery-action gallery-action-muted sota-bk-btn-secondary"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Quay lại
        </button>

        <button
          type="button"
          disabled={!totalTickets || submitting}
          onClick={onConfirm}
          className="gallery-action sota-bk-btn-primary"
        >
          <span>{submitting ? "Đang phát hành vé…" : "Xác nhận đặt vé"}</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export function ConfirmStep({
  receipt,
  onReset,
}: {
  receipt: PassReceipt
  onReset: () => void
}) {
  return (
    <div className="space-y-6">
      <div className="border border-[#d7d7d7] border-l-[3px] border-l-black bg-[#fafafa] p-5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#c81e1e]">
          {receipt.demo ? "Hoàn tất (Thử nghiệm)" : "Phát hành vé thành công"}
        </p>
        <h3 className="mt-1 font-heading text-2xl font-semibold text-black">
          Vé điện tử của bạn đã sẵn sàng sử dụng.
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {receipt.demo
            ? "Vé được lưu cục bộ trong phiên thử nghiệm. Hãy dùng mã QR hoặc nút In vé bên cạnh để xem lại luồng soát vé."
            : "Vé đã được lưu vào hồ sơ cá nhân của bạn. Vui lòng xuất trình mã QR ở thẻ vé bên cạnh (hoặc bản in) tại cổng an ninh bảo tàng."}
        </p>
      </div>

      <div className="border-t border-[#e5e5e5] pt-5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-black">
          Lưu ý khi đến tham quan
        </p>
        <ul className="mt-3 grid gap-2 text-sm text-stone-600">
          <li>• Có mặt trước khung giờ đã chọn tối thiểu 15 phút để làm thủ tục kiểm tra an ninh.</li>
          <li>• Toàn bộ các khu trưng bày thường trực tại cụm Smithsonian đều miễn phí vào cửa.</li>
          {receipt.demo ? (
            <li>
              • Vé thử nghiệm chỉ lưu cục bộ trên trình duyệt này; hãy in vé hoặc lưu mã QR ngay.
            </li>
          ) : (
            <li>• Có thể mở lại mã QR bất kỳ lúc nào tại trang Hồ sơ cá nhân.</li>
          )}
        </ul>
      </div>

      <div className="sota-bk-no-print flex flex-wrap items-center gap-3 border-t border-[#e5e5e5] pt-5">
        <Link href="/tai-khoan" className="gallery-action sota-bk-btn-primary">
          <span>Xem vé của tôi</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <button type="button" onClick={onReset} className="gallery-action gallery-action-muted sota-bk-btn-secondary">
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Đặt thêm vé khác
        </button>
      </div>
    </div>
  )
}
