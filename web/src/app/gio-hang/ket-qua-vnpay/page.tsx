"use client"

import { ContentState } from "@/components/site/content-state"
import { GalleryMasthead } from "@/components/site/gallery-masthead"
import { ApiClientError, api } from "@/lib/api/client"
import type { PaymentStatus } from "@/lib/api/types"
import { useCart } from "@/lib/cart-context"
import {
  cartFingerprint,
  isSandboxPaymentUrl,
  readVnpayDraft,
  saveVnpayDraft,
  vnpayOrderId,
  vnpayResultHref,
} from "@/lib/vnpay-checkout"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"

type Result = {
  state: PaymentStatus | "loading" | "error" | "sign-in"
  invoice?: string
  expired?: boolean
  /** still unpaid after the last automatic check */
  stalled?: boolean
}

/** automatic checks after the first one, 2.5 s apart (about 22 s in all) */
const VNPAY_POLL_LIMIT = 9
const VNPAY_POLL_MS = 2500

function PaymentResult({ orderId }: { orderId: string }) {
  const [result, setResult] = useState<Result>({ state: "loading" })
  const { items, hydrated, removeItems } = useCart()
  const [attempt, retry] = useState(0)
  const [opening, setOpening] = useState(false)
  const [openingFailed, setOpeningFailed] = useState(false)

  useEffect(() => {
    if (!hydrated || !["paid", "failed"].includes(result.state)) return
    const draft = readVnpayDraft()
    if (draft?.orderId !== orderId) return
    if (result.state === "paid") {
      const lines = new Set(draft.fingerprint.split(","))
      removeItems(
        items.filter((item) => lines.has(cartFingerprint([item]))).map(({ productId }) => productId)
      )
    }
    saveVnpayDraft(null)
  }, [hydrated, items, orderId, removeItems, result.state])

  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout>
    let remaining = VNPAY_POLL_LIMIT

    async function check() {
      try {
        const { data } = await api.shopOrders.get(orderId)
        if (!active) return
        if (data.order.payment_method !== "vnpay_sandbox") {
          setResult({ state: "error" })
          return
        }
        const expired = Boolean(
          data.order.payment_expires_at && Date.parse(data.order.payment_expires_at) <= Date.now()
        )
        const unpaid = data.order.payment_status === "unpaid"
        const keepChecking = unpaid && remaining-- > 0
        setResult({
          state: data.order.payment_status,
          invoice: data.invoice?.invoice_number,
          expired,
          stalled: unpaid && !keepChecking,
        })
        if (keepChecking) timer = setTimeout(check, VNPAY_POLL_MS)
      } catch (error) {
        if (active)
          setResult({
            state: error instanceof ApiClientError && error.status === 401 ? "sign-in" : "error",
          })
      }
    }

    void check()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [attempt, orderId])

  const refresh = (
    <button
      type="button"
      className="gallery-action gallery-action-muted"
      onClick={() => {
        setResult({ state: "loading" })
        retry((n) => n + 1)
      }}
    >
      Kiểm tra lại
    </button>
  )
  const history = (
    <Link href="/tai-khoan?tab=orders" className="gallery-action">
      Xem lịch sử đơn
    </Link>
  )

  async function resumePayment() {
    setOpening(true)
    setOpeningFailed(false)
    try {
      const { data } = await api.shopOrders.vnpayLink(orderId)
      if (!isSandboxPaymentUrl(data.payment_url)) throw new Error()
      window.location.assign(data.payment_url)
    } catch {
      setOpeningFailed(true)
      setOpening(false)
    }
  }

  switch (result.state) {
    case "loading":
      return <ContentState state="loading" title="Đang kiểm tra trạng thái đơn…" />
    case "sign-in":
      return (
        <ContentState
          state="error"
          title="Đăng nhập để xem kết quả"
          action={
            <Link
              className="gallery-action"
              href={`/dang-nhap?next=${encodeURIComponent(vnpayResultHref(orderId))}`}
            >
              Đăng nhập
            </Link>
          }
        />
      )
    case "error":
      return (
        <ContentState state="error" title="Chưa xem được trạng thái đơn" action={refresh}>
          Hãy kiểm tra lại bằng tài khoản đã tạo đơn hoặc mở lịch sử đơn hàng.
        </ContentState>
      )
    case "paid":
      return (
        <ContentState state="success" title="VNPay Sandbox đã xác nhận" action={history}>
          {result.invoice ? `Hóa đơn thử nghiệm ${result.invoice}. ` : ""}Giao dịch dùng môi trường
          thử nghiệm, không thu tiền thật.
        </ContentState>
      )
    case "failed":
      return (
        <ContentState
          state="error"
          title="Thanh toán Sandbox chưa hoàn tất"
          action={
            <Link href="/gio-hang" className="gallery-action">
              Về giỏ hàng
            </Link>
          }
        >
          Đơn thử nghiệm đã hủy. Bạn có thể bắt đầu một đơn mới.
        </ContentState>
      )
    default:
      return (
        <ContentState
          state={result.stalled ? "empty" : "loading"}
          title={result.stalled ? "VNPay Sandbox chưa gửi kết quả" : "Chờ VNPay Sandbox xác nhận"}
          action={
            <div className="flex flex-wrap gap-2">
              {refresh}
              {result.stalled && history}
              {!result.expired && (
                <button
                  type="button"
                  className="gallery-action"
                  disabled={opening}
                  onClick={resumePayment}
                >
                  {opening ? "Đang mở VNPay…" : "Tiếp tục tại VNPay"}
                </button>
              )}
              {openingFailed && (
                <p role="alert" className="w-full text-sm text-rose-900">
                  Chưa mở được phiên VNPay. Vui lòng kiểm tra lại trạng thái.
                </p>
              )}
            </div>
          }
        >
          {result.stalled
            ? "Sota đã tự kiểm tra trong khoảng 20 giây nhưng máy chủ chưa nhận thông báo từ VNPay. Nếu bạn đã thanh toán, hãy bấm Kiểm tra lại sau ít phút hoặc xem lịch sử đơn; đơn chưa thanh toán sẽ không bị trừ tiền."
            : result.expired
              ? "Liên kết đã hết hạn. Máy chủ vẫn chờ kết quả đối soát từ VNPay."
              : "Trạng thái sẽ cập nhật khi máy chủ nhận thông báo từ VNPay."}
        </ContentState>
      )
  }
}

function ResultContent() {
  const params = useSearchParams()
  const orderId = vnpayOrderId(params.get("order") ?? params.get("vnp_TxnRef"))
  return orderId ? (
    <PaymentResult key={orderId} orderId={orderId} />
  ) : (
    <ContentState
      state="error"
      title="Thiếu mã đơn VNPay Sandbox"
      action={
        <Link href="/tai-khoan?tab=orders" className="gallery-action">
          Xem lịch sử đơn
        </Link>
      }
    />
  )
}

export default function VnpayResultPage() {
  return (
    <div className="gallery-page sota-workspace">
      <GalleryMasthead title="Kết quả thanh toán thử nghiệm" />
      <div className="gallery-wrap py-8 md:py-12">
        <Suspense fallback={<ContentState state="loading" title="Đang mở kết quả…" />}>
          <ResultContent />
        </Suspense>
      </div>
    </div>
  )
}
