"use client"

import { EntryQr } from "@/components/site/entry-qr"
import type { PassMuseum } from "@/lib/booking-utils"
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion"
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Check,
  Copy,
  MapPin,
  Printer,
  Ticket,
} from "lucide-react"
import Image from "next/image"
import type { PointerEvent } from "react"

export type { PassMuseum }

export type PassTierLine = {
  id: string
  name: string
  qty: number
  priceFormatted: string
}

export type PassReceipt = {
  code: string
  invoice?: string
  total: number
  demo: boolean
}

export type PassPrimaryAction = {
  label: string
  disabled?: boolean
  onClick: () => void
}

export function TicketPassPreview({
  museum,
  formattedDate,
  slot,
  tierLines,
  totalTickets,
  totalFormatted,
  receipt,
  step,
  copied,
  onCopyCode,
  onPrint,
  onDownloadIcs,
  primaryAction,
}: {
  museum?: PassMuseum
  formattedDate: string
  slot: string | null
  tierLines: PassTierLine[]
  totalTickets: number
  totalFormatted: string
  receipt?: PassReceipt
  step: number
  copied: boolean
  onCopyCode: () => void
  onPrint: () => void
  onDownloadIcs?: () => void
  primaryAction?: PassPrimaryAction
}) {
  const confirmed = step === 3 && Boolean(receipt)
  const reduceMotion = useReducedMotion()

  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 190, damping: 24 })
  const sy = useSpring(py, { stiffness: 190, damping: 24 })

  const rotateX = useTransform(sy, [0, 1], [4.5, -4.5])
  const rotateY = useTransform(sx, [0, 1], [-5.5, 5.5])
  const foilX = useTransform(sx, [0, 1], ["-20%", "20%"])
  const foilY = useTransform(sy, [0, 1], ["-20%", "20%"])

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    px.set((event.clientX - rect.left) / rect.width)
    py.set((event.clientY - rect.top) / rect.height)
  }

  function handlePointerLeave() {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <aside aria-label="Bản xem trước vé vào cửa" className="sota-pass-aside">
      <motion.div
        className="sota-pass"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={reduceMotion ? undefined : { rotateX, rotateY }}
      >
        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            className="sota-pass-foil"
            style={{ x: foilX, y: foilY }}
          />
        )}

        <div className="sota-pass-head">
          <span>SMITHSONIAN · TIMED-ENTRY</span>
          <span className="text-[#ff3530]">{confirmed ? "ISSUED" : `BƯỚC ${step + 1}/4`}</span>
        </div>

        <div className="sota-pass-body">
          {museum ? (
            <div className="flex items-start gap-3 border-b border-[#e5e5e5] pb-3">
              <div className="relative size-14 shrink-0 overflow-hidden border border-[#d7d7d7] bg-stone-100">
                <Image
                  src={museum.image}
                  alt={museum.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-stone-500">
                  Bảo tàng điểm đến
                </p>
                <p className="mt-0.5 font-heading text-xl font-semibold leading-tight text-black">
                  {museum.name}
                </p>
                <p className="mt-1 flex items-start gap-1 text-xs text-stone-600">
                  <MapPin className="mt-0.5 size-3 shrink-0 text-[#eb0400]" aria-hidden="true" />
                  <span className="truncate">{museum.address}</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="border-b border-[#e5e5e5] pb-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-stone-500">
                Chưa chọn bảo tàng
              </p>
              <p className="mt-1 font-heading text-xl italic text-stone-400">
                Vui lòng chọn bảo tàng ở bước 01
              </p>
            </div>
          )}

          <div className="mt-3.5 grid grid-cols-2 gap-3 text-xs">
            <div className="border border-[#e5e5e5] bg-[#fafafa] p-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
                Ngày tham quan
              </p>
              <p className="mt-1 flex items-center gap-1.5 font-semibold text-black">
                <CalendarDays className="size-3.5 text-stone-600" aria-hidden="true" />
                {formattedDate || "Chưa chọn"}
              </p>
            </div>
            <div className="border border-[#e5e5e5] bg-[#fafafa] p-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
                Khung giờ vào cổng
              </p>
              <p className="mt-1 font-mono font-bold text-black">{slot ?? "— : —"}</p>
            </div>
          </div>

          <div className="mt-3.5 space-y-1.5 border-t border-[#e5e5e5] pt-3">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-stone-500">
              <span>Chi tiết vé</span>
              <span>{totalTickets} khách</span>
            </div>

            {tierLines.length > 0 ? (
              tierLines.map((line) => (
                <div
                  key={line.id}
                  className="flex items-center justify-between text-xs text-stone-800"
                >
                  <span>
                    {line.name} × {line.qty}
                  </span>
                  <span className="font-mono font-semibold">{line.priceFormatted}</span>
                </div>
              ))
            ) : (
              <p className="text-xs italic text-stone-400">Chưa chọn số lượng vé</p>
            )}

            <div className="flex items-baseline justify-between border-t border-[#e5e5e5] pt-2.5">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-black">
                Tổng thanh toán
              </span>
              <span className="font-heading text-2xl font-semibold text-black">
                {step >= 2 || totalTickets > 0 ? totalFormatted : "Miễn phí"}
              </span>
            </div>
          </div>

          <div className="sota-pass-tear" aria-hidden="true" />

          {confirmed && receipt ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <motion.span
                  className="sota-pass-stamp"
                  initial={reduceMotion ? { rotate: -4 } : { scale: 1.45, opacity: 0, rotate: -14 }}
                  animate={{ scale: 1, opacity: 1, rotate: -4 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                >
                  {receipt.demo ? "BẢN THỬ NGHIỆM" : "ĐÃ PHÁT HÀNH · HỢP LỆ"}
                </motion.span>
                {receipt.invoice && (
                  <span className="font-mono text-[11px] font-semibold text-stone-600">
                    {receipt.invoice}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3.5 border border-[#e5e5e5] bg-[#fafafa] p-2.5">
                <div className="shrink-0 border border-[#d7d7d7] bg-white p-1">
                  <EntryQr value={receipt.code} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
                    Mã vào cổng (Gate Code)
                  </p>
                  <p className="mt-0.5 break-all font-mono text-base font-bold tracking-wider text-black">
                    {receipt.code}
                  </p>
                  <button
                    type="button"
                    onClick={onCopyCode}
                    className="sota-bk-no-print mt-2 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-700 underline underline-offset-4 hover:text-[#eb0400]"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3" aria-hidden="true" /> Đã sao chép
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" aria-hidden="true" /> Sao chép mã
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="sota-bk-no-print grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button type="button" onClick={onPrint} className="sota-bk-btn-secondary w-full">
                  <Printer className="size-4" aria-hidden="true" />
                  In vé / PDF
                </button>
                {onDownloadIcs && (
                  <button
                    type="button"
                    onClick={onDownloadIcs}
                    className="sota-bk-btn-secondary w-full"
                  >
                    <CalendarPlus className="size-4" aria-hidden="true" />
                    Lưu vào Lịch
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 border border-dashed border-[#cccccc] bg-[#fafafa] px-3 py-3 text-xs text-stone-600">
                <div className="flex items-center gap-2.5">
                  <Ticket className="size-4 shrink-0 text-stone-400" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-black">
                      Mã QR vào cổng
                    </p>
                    <p className="text-[11px] text-stone-500">
                      Sẽ được cấp ngay sau khi xác nhận ở bước 03.
                    </p>
                  </div>
                </div>
              </div>
              {primaryAction && (
                <button
                  type="button"
                  disabled={primaryAction.disabled}
                  onClick={primaryAction.onClick}
                  className="sota-bk-btn-primary sota-bk-no-print w-full"
                >
                  <span>{primaryAction.label}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </aside>
  )
}
