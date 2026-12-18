"use client"

import { Check } from "lucide-react"
import Link from "next/link"

export function CheckoutReceipt({
  receipt,
  hasRemainingItems,
  onBack,
}: {
  receipt: { code: string; demo: boolean }
  hasRemainingItems: boolean
  onBack: () => void
}) {
  return (
    <section
      className="gallery-sheet relative mx-auto max-w-2xl p-7 text-center sm:p-12"
      aria-labelledby="receipt-heading"
    >
      <Check aria-hidden="true" className="mx-auto mb-5 size-10 text-[#c81e1e]" />
      <h2 id="receipt-heading" role="status" className="font-heading text-4xl text-black">
        Đã xác nhận đơn thử nghiệm
      </h2>
      <p className="mt-4 text-stone-600">
        {receipt.demo ? "Mã đơn thử nghiệm" : "Số hóa đơn thử nghiệm"}
      </p>
      <p className="mt-1 break-all font-mono text-xl font-bold text-black">{receipt.code}</p>
      <p className="mt-4 text-stone-600">
        Đơn chỉ dùng để minh họa. SOTA không thu tiền hoặc giao hàng.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          className="gallery-action"
          href={
            receipt.demo
              ? "/tai-khoan?tab=orders#thu-nghiem-tren-thiet-bi"
              : "/tai-khoan?tab=orders"
          }
        >
          Xem lịch sử đơn hàng
        </Link>
        {hasRemainingItems ? (
          <button type="button" onClick={onBack} className="gallery-action gallery-action-muted">
            Về giỏ hàng
          </button>
        ) : (
          <Link href="/cua-hang" className="gallery-action gallery-action-muted">
            Tiếp tục mua sắm
          </Link>
        )}
      </div>
    </section>
  )
}
