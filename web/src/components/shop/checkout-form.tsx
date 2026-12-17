"use client"

import Link from "next/link"
import type { FormEventHandler } from "react"

export function CheckoutForm({
  onSubmit,
  busy,
  submitting,
  hasChanges,
  error,
  subtotal,
  shippingFee,
  formatTotal,
  sandboxAvailable,
}: {
  onSubmit: FormEventHandler<HTMLFormElement>
  busy: boolean
  submitting: boolean
  hasChanges: boolean
  error: string
  subtotal: number
  shippingFee: number
  formatTotal: (amount: number) => string
  sandboxAvailable: boolean
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="gallery-sheet relative !bg-[#f7f7f5] p-5 sm:p-7 lg:sticky lg:top-24"
    >
      <h2 className="font-heading text-3xl font-semibold text-black">Đặt hàng thử nghiệm</h2>
      <p className="mt-2 text-sm text-stone-700">
        SOTA mô phỏng quy trình đặt hàng. Không thu tiền hoặc giao hàng. Bạn có thể dùng thông tin
        mẫu.
      </p>
      <fieldset disabled={busy} className="mt-5 min-w-0 space-y-4">
        <label className="grid gap-1.5 text-sm font-semibold">
          Họ và tên
          <input
            name="name"
            autoComplete="name"
            required
            className="gallery-control w-full px-3 text-base font-normal"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Số điện thoại
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            className="gallery-control w-full px-3 text-base font-normal"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Địa chỉ giao hàng
          <textarea
            name="address"
            autoComplete="street-address"
            rows={2}
            required
            className="gallery-control w-full p-3 text-base font-normal"
          />
        </label>
      </fieldset>
      <dl className="mt-6 space-y-2 border-t border-[#e5e5e5] pt-4">
        <div className="flex justify-between gap-3">
          <dt>Tạm tính</dt>
          <dd className="tabular-nums">{formatTotal(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Phí giao hàng mô phỏng</dt>
          <dd className="tabular-nums">{formatTotal(shippingFee)}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-[#e5e5e5] pt-3 text-lg font-semibold text-black">
          <dt>Tổng tiền mô phỏng</dt>
          <dd className="tabular-nums">{formatTotal(subtotal + shippingFee)}</dd>
        </div>
      </dl>
      {error && (
        <p
          role="alert"
          className="mt-4 border-l-2 border-[#c81e1e] bg-rose-50 p-3 text-sm text-rose-900"
        >
          {error}{" "}
          {error.includes("đăng nhập") && (
            <Link href="/dang-nhap?next=%2Fgio-hang" className="font-semibold underline">
              Đăng nhập
            </Link>
          )}
        </p>
      )}
      {hasChanges && (
        <p className="mt-3 text-sm text-stone-700">
          Cập nhật hoặc bỏ các vật phẩm được đánh dấu trong giỏ để tiếp tục.
        </p>
      )}
      <button
        type="submit"
        name="payment"
        value="simulation"
        disabled={busy || hasChanges}
        className="gallery-action mt-5 min-h-12 w-full disabled:opacity-60"
      >
        {submitting ? "Đang xác nhận…" : "Xác nhận đơn thử nghiệm"}
      </button>
      {sandboxAvailable && (
        <button
          type="submit"
          name="payment"
          value="vnpay"
          disabled={busy || hasChanges}
          className="gallery-action gallery-action-muted mt-2 min-h-12 w-full disabled:opacity-60"
        >
          Thanh toán qua VNPay Sandbox
        </button>
      )}
    </form>
  )
}
