"use client"

import { CheckoutCartLine } from "@/components/shop/checkout-cart-line"
import { CheckoutForm } from "@/components/shop/checkout-form"
import { CheckoutReceipt } from "@/components/shop/checkout-receipt"
import { ContentState } from "@/components/site/content-state"
import { ConfirmDialog } from "@/components/site/gallery-dialog"
import { GalleryMasthead } from "@/components/site/gallery-masthead"
import { ApiClientError, api } from "@/lib/api/client"
import { type CartItem, useCart } from "@/lib/cart-context"
import { type CartChange, reviewCart } from "@/lib/cart-review"
import { saveDeviceOrder } from "@/lib/device-history"
import { formatPrice, museumBySlug, products } from "@/lib/mock-data"
import { formatShopPrice, isLiveProduct } from "@/lib/shop-price"
import {
  type SimulationAttempt,
  completedCartItems,
  readSimulationAttempt,
  saveSimulationAttempt,
} from "@/lib/simulation-checkout"
import { groupBy, randomCode } from "@/lib/utils"
import {
  cartFingerprint,
  isSandboxPaymentUrl,
  readVnpayDraft,
  saveVnpayDraft,
  vnpayOrderId,
  vnpayResultHref,
} from "@/lib/vnpay-checkout"
import Link from "next/link"
import { type FormEvent, useEffect, useRef, useState } from "react"

const VIETNAMESE_TEXT = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

function cartGroup(item: CartItem) {
  const slug =
    item.museumSlug ?? products.find((product) => product.id === item.productId)?.museumSlug ?? ""
  return (isLiveProduct(item.productId) ? "live:" : "demo:") + slug
}

function checkoutError(error: unknown) {
  if (error instanceof ApiClientError) {
    if (error.status === 401) return "Hãy đăng nhập để đặt các vật phẩm trong giỏ này."
    if (
      error.code === "out_of_stock" ||
      error.code === "product_unavailable" ||
      error.status === 404
    ) {
      return "Một vật phẩm không còn đủ hàng. Hãy kiểm tra lại số lượng hoặc bỏ vật phẩm khỏi giỏ."
    }
    if (error.code === "price_changed")
      return "Giá sản phẩm đã thay đổi. Hãy kiểm tra lại giá và tồn kho ngay trong giỏ."
    if (error.code === "vnpay_unavailable")
      return "VNPay Sandbox chưa sẵn sàng. Bạn vẫn có thể xác nhận đơn thử nghiệm."
  }
  // only our own Vietnamese messages are shown as-is; raw parser or server text ("Unexpected token '<'…") is not
  if (
    error instanceof Error &&
    !(error instanceof TypeError) &&
    VIETNAMESE_TEXT.test(error.message)
  )
    return error.message
  return "Chưa thể kết nối để đặt hàng. Giỏ hàng vẫn được lưu, bạn có thể thử lại."
}

export default function CartPage() {
  const {
    items,
    hydrated,
    recoveryNotice,
    dismissRecoveryNotice,
    updateQty,
    removeItem,
    removeItems,
    applyProductSnapshot,
  } = useCart()
  const [selectedGroup, setSelectedGroup] = useState("")
  const [receipt, setReceipt] = useState<{ code: string; demo: boolean } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [checking, setChecking] = useState(false)
  const [changes, setChanges] = useState(new Map<string, CartChange>())
  const [reviewMessage, setReviewMessage] = useState("")
  const [error, setError] = useState("")
  const [pendingRemoval, setPendingRemoval] = useState<CartItem | null>(null)
  const removeDialog = useRef<HTMLDialogElement>(null)
  const submitLock = useRef(false)
  const [pendingAttempt, setPendingAttempt] = useState<SimulationAttempt | null>(null)
  useEffect(() => {
    queueMicrotask(() => setPendingAttempt(readSimulationAttempt()))
  }, [])
  const groups = groupBy(items, cartGroup)
  const group = groups.has(selectedGroup) ? selectedGroup : (groups.keys().next().value ?? "")
  const selectedItems = groups.get(group) ?? []
  const isDemo = group.startsWith("demo:")
  const sandboxAvailable = !isDemo && process.env.NEXT_PUBLIC_VNPAY_SANDBOX_ENABLED === "true"
  const busy = submitting || checking
  // an unconfirmed live order only blocks live checkout; demo carts never reach the server
  const blockedByAttempt = Boolean(pendingAttempt) && !isDemo
  const hasChanges = selectedItems.some(({ productId }) => changes.has(productId))
  const subtotal = selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  const shippingFee = isDemo ? 120 : 30_000
  const formatTotal = (value: number) =>
    isDemo ? formatPrice(value) : formatShopPrice(value, selectedItems[0]?.productId ?? "")

  async function finishSimulation(attempt: SimulationAttempt) {
    const { data } = await api.carts
      .checkout(attempt.cartId, attempt.shipping)
      .catch((cause: unknown) => {
        // These explicit rejections happen before a transaction can create an order.
        // An uncertain response or an authentication failure keeps the original attempt.
        if (
          cause instanceof ApiClientError &&
          ["out_of_stock", "product_unavailable", "cart_empty", "price_changed"].includes(
            cause.code ?? ""
          )
        ) {
          saveSimulationAttempt(null)
          setPendingAttempt(null)
        }
        throw cause
      })
    // The backend has confirmed the persisted order. Cart cleanup must not turn
    // a successful response into a new order attempt if browser storage is blocked.
    try {
      saveSimulationAttempt(null)
    } catch {}
    setPendingAttempt(null)
    removeItems(completedCartItems(items, attempt.items))
    setReceipt({ code: data.invoice.invoice_number, demo: false })
  }

  async function retrySimulation() {
    if (!pendingAttempt || submitLock.current) return
    submitLock.current = true
    setSubmitting(true)
    setError("")
    try {
      await finishSimulation(pendingAttempt)
    } catch (cause) {
      setError(checkoutError(cause))
    } finally {
      submitLock.current = false
      setSubmitting(false)
    }
  }

  async function checkItems() {
    const result = await reviewCart(selectedItems, (id) =>
      api.products.get(id).then(({ data }) => data)
    )
    for (const { productId, price, inventory } of result.stockUpdates) {
      applyProductSnapshot(productId, { price, inventory })
    }
    setChanges(result.changes)
    return result
  }

  async function refreshCart() {
    if (submitLock.current) return
    submitLock.current = true
    setChecking(true)
    setError("")
    setReviewMessage("")
    try {
      const result = await checkItems()
      setReviewMessage(
        result.changes.size
          ? "Giá hoặc tồn kho đã thay đổi. Kiểm tra các vật phẩm được đánh dấu."
          : "Giá và tồn kho đã được kiểm tra."
      )
    } catch (cause) {
      setError(checkoutError(cause))
    } finally {
      setChecking(false)
      submitLock.current = false
    }
  }

  function acceptChange(productId: string) {
    const change = changes.get(productId)
    if (!change || change.unavailable || change.inventory === 0) return
    applyProductSnapshot(productId, { price: change.price, inventory: change.inventory })
    setChanges((previous) => {
      const next = new Map(previous)
      next.delete(productId)
      return next
    })
    setReviewMessage("Đã cập nhật giỏ. Tổng tiền mô phỏng đã được tính lại.")
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedItems.length || hasChanges || blockedByAttempt || submitLock.current) return
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    const useVnpay =
      sandboxAvailable && submitter instanceof HTMLButtonElement && submitter.value === "vnpay"

    const form = new FormData(event.currentTarget)
    const name = String(form.get("name") ?? "").trim()
    const phone = String(form.get("phone") ?? "").trim()
    const address = String(form.get("address") ?? "").trim()
    if (!name || !phone || !address) {
      setError("Vui lòng điền đủ họ tên, số điện thoại và địa chỉ giao hàng.")
      return
    }

    submitLock.current = true
    setSubmitting(true)
    setError("")
    setReviewMessage("")
    try {
      let code: string
      const fingerprint = cartFingerprint(selectedItems)
      const draft = useVnpay ? readVnpayDraft() : null
      const shipping = { shipping_name: name, shipping_phone: phone, shipping_address: address }
      const expectedTotal = (subtotal + shippingFee).toFixed(2)
      async function startSandbox(cartId: string) {
        saveVnpayDraft({ cartId, fingerprint })
        try {
          const { data } = await api.carts.startVnpay(cartId, shipping, expectedTotal)
          const orderId = vnpayOrderId(data.order_id)
          if (!orderId || !isSandboxPaymentUrl(data.payment_url))
            throw new Error("Không thể mở liên kết VNPay Sandbox.")
          saveVnpayDraft({ cartId, fingerprint, orderId })
          window.location.assign(data.payment_url)
        } catch (cause) {
          if (cause instanceof ApiClientError && [400, 403, 404, 409, 422].includes(cause.status))
            saveVnpayDraft(null)
          throw cause
        }
      }
      if (draft?.fingerprint === fingerprint) {
        if (draft.orderId) window.location.assign(vnpayResultHref(draft.orderId))
        else await startSandbox(draft.cartId)
        return
      }
      if (isDemo) {
        const id = "ORD-" + randomCode()
        saveDeviceOrder({
          id,
          items: selectedItems,
          total: subtotal + shippingFee,
          name,
          address,
          demo: true,
          createdAt: new Date().toISOString(),
        })
        code = id
      } else {
        const { museumId, changes: updates } = await checkItems()
        if (updates.size || !museumId) {
          setReviewMessage("Giá hoặc tồn kho đã thay đổi. Kiểm tra các vật phẩm được đánh dấu.")
          return
        }

        const { data: carts } = await api.carts.list()
        let serverCart = carts.find((cart) => cart.museum_id === museumId)
        if (!serverCart) {
          try {
            serverCart = (await api.carts.create(museumId)).data
          } catch (cause) {
            if (!(cause instanceof ApiClientError) || cause.status !== 409) throw cause
            serverCart = (await api.carts.list()).data.find((cart) => cart.museum_id === museumId)
            if (!serverCart) throw cause
          }
        }

        for (const saved of serverCart.items ?? []) {
          if (!selectedItems.some((item) => item.productId === saved.product_id)) {
            await api.carts.removeItem(serverCart.id, saved.id)
          }
        }
        for (const item of selectedItems) {
          const saved = serverCart.items?.find((row) => row.product_id === item.productId)
          if (!saved) await api.carts.addItem(serverCart.id, item.productId, item.qty)
          else if (saved.quantity !== item.qty)
            await api.carts.updateItem(serverCart.id, saved.id, item.qty)
        }

        if (useVnpay) {
          await startSandbox(serverCart.id)
          return
        }
        const attempt = { cartId: serverCart.id, items: selectedItems, shipping }
        // stored before the request so a reload can recover it, but only shown if this attempt fails
        saveSimulationAttempt(attempt)
        try {
          await finishSimulation(attempt)
        } catch (cause) {
          setPendingAttempt(readSimulationAttempt())
          throw cause
        }
        return
      }

      removeItems(selectedItems.map(({ productId }) => productId))
      setReceipt({ code, demo: isDemo })
    } catch (cause) {
      setError(checkoutError(cause))
    } finally {
      setSubmitting(false)
      submitLock.current = false
    }
  }

  return (
    <div className="gallery-page sota-workspace sota-visitor-cart">
      <GalleryMasthead title="Giỏ hàng">
        <Link href="/cua-hang" className="sota-link mt-3">
          Trở lại cửa hàng lưu niệm
        </Link>
      </GalleryMasthead>
      <div className="gallery-wrap py-7 md:py-10">
        {recoveryNotice && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-l-2 border-black bg-white p-4 text-sm">
            <p role="status">{recoveryNotice}</p>
            <button
              type="button"
              className="min-h-11 font-semibold underline"
              onClick={dismissRecoveryNotice}
            >
              Đã hiểu
            </button>
          </div>
        )}
        {pendingAttempt && !receipt && (
          <div className="mb-5 space-y-3 border-l-2 border-[#c81e1e] bg-white p-4 text-sm">
            <p role="status">
              Có một lần xác nhận chưa nhận được kết quả. Kiểm tra đơn này trước khi đặt tiếp để
              tránh tạo đơn trùng.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="gallery-action"
                disabled={busy}
                onClick={retrySimulation}
              >
                {submitting ? "Đang kiểm tra đơn…" : "Kiểm tra đơn trước"}
              </button>
              <Link
                href="/tai-khoan?tab=orders"
                className="inline-flex min-h-11 items-center font-semibold underline"
              >
                Xem lịch sử đơn hàng
              </Link>
              <button
                type="button"
                className="inline-flex min-h-11 items-center underline"
                disabled={busy}
                onClick={() => {
                  saveSimulationAttempt(null)
                  setPendingAttempt(null)
                  setError("")
                }}
              >
                Đã kiểm tra, bỏ qua
              </button>
            </div>
            {error && (
              <p role="alert" className="text-rose-900">
                {error}{" "}
                {error.includes("đăng nhập") && (
                  <Link href="/dang-nhap?next=%2Fgio-hang" className="underline">
                    Đăng nhập
                  </Link>
                )}
              </p>
            )}
          </div>
        )}
        {receipt ? (
          <CheckoutReceipt
            receipt={receipt}
            hasRemainingItems={items.length > 0}
            onBack={() => setReceipt(null)}
          />
        ) : !hydrated ? (
          <ContentState state="loading" title="Đang tải giỏ hàng…" />
        ) : selectedItems.length === 0 ? (
          <ContentState
            state="empty"
            title="Giỏ hàng đang trống"
            action={
              <Link className="gallery-action" href="/cua-hang">
                Khám phá quà lưu niệm
              </Link>
            }
          >
            Tìm bưu thiếp, sách nghệ thuật và quà tặng trong cửa hàng Sota.
          </ContentState>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,1fr)] lg:gap-12">
            <section aria-labelledby="cart-items-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="cart-items-title"
                  className="font-heading text-3xl font-semibold text-black"
                >
                  Vật phẩm đã chọn
                </h2>
                <Link href="/cua-hang" className="sota-link">
                  Tiếp tục mua sắm
                </Link>
              </div>
              {groups.size > 1 && (
                <label className="mt-5 grid gap-2 text-sm font-semibold">
                  Chọn giỏ để đặt theo bảo tàng
                  <select
                    className="gallery-control px-3"
                    value={group}
                    disabled={busy}
                    onChange={(event) => {
                      setSelectedGroup(event.target.value)
                      setError("")
                      setReviewMessage("")
                    }}
                  >
                    {Array.from(groups, ([key, lines]) => {
                      const museum = museumBySlug(key.slice(key.indexOf(":") + 1))
                      return (
                        <option key={key} value={key}>
                          {museum?.name ?? "Bảo tàng Smithsonian"}
                          {key.startsWith("demo:") ? " · Dữ liệu mẫu" : ""} · {lines.length} loại
                        </option>
                      )
                    })}
                  </select>
                </label>
              )}
              {!isDemo && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={refreshCart}
                  className="gallery-action gallery-action-muted mt-4"
                >
                  {checking ? "Đang kiểm tra…" : "Kiểm tra giá và tồn kho"}
                </button>
              )}
              {reviewMessage && (
                <p role="status" className="mt-3 text-sm text-stone-700">
                  {reviewMessage}
                </p>
              )}
              <ul className="gallery-sheet mt-6 divide-y divide-[#e5e5e5] px-4 sm:px-6">
                {selectedItems.map((item) => (
                  <CheckoutCartLine
                    key={item.productId}
                    item={item}
                    change={changes.get(item.productId)}
                    busy={busy}
                    onQuantity={(qty) => updateQty(item.productId, qty)}
                    onRemove={() => {
                      setPendingRemoval(item)
                      removeDialog.current?.showModal()
                    }}
                    onApply={() => acceptChange(item.productId)}
                  />
                ))}
              </ul>
            </section>
            <CheckoutForm
              onSubmit={submitOrder}
              busy={busy || blockedByAttempt}
              submitting={submitting}
              hasChanges={hasChanges}
              error={blockedByAttempt ? "" : error}
              subtotal={subtotal}
              shippingFee={shippingFee}
              formatTotal={formatTotal}
              sandboxAvailable={sandboxAvailable}
            />
          </div>
        )}
      </div>
      <ConfirmDialog
        dialogRef={removeDialog}
        title="Xóa vật phẩm khỏi giỏ?"
        confirmLabel="Xóa vật phẩm"
        onClose={() => setPendingRemoval(null)}
        onConfirm={() => {
          if (pendingRemoval && !submitLock.current) removeItem(pendingRemoval.productId)
        }}
      >
        {pendingRemoval?.name} sẽ được bỏ khỏi giỏ hàng.
      </ConfirmDialog>
    </div>
  )
}
