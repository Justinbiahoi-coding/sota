import type { CheckoutRequest } from "@/lib/api/types"
import type { CartItem } from "@/lib/cart-context"
import { cartFingerprint } from "@/lib/vnpay-checkout"

const KEY = "sota_simulation_checkout"
export type SimulationAttempt = {
  cartId: string
  items: CartItem[]
  shipping: CheckoutRequest
}

export function readSimulationAttempt(): SimulationAttempt | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const attempt = JSON.parse(raw) as SimulationAttempt | null
    if (
      !attempt ||
      typeof attempt.cartId !== "string" ||
      !Array.isArray(attempt.items) ||
      !attempt.items.length ||
      !attempt.items.every(
        (item) =>
          item &&
          typeof item.productId === "string" &&
          Number.isFinite(item.price) &&
          Number.isSafeInteger(item.qty) &&
          item.qty > 0
      ) ||
      !attempt.shipping ||
      !["shipping_name", "shipping_phone", "shipping_address"].every(
        (key) => typeof attempt.shipping[key as keyof CheckoutRequest] === "string"
      )
    )
      return null
    return attempt
  } catch {
    return null
  }
}

export function saveSimulationAttempt(attempt: SimulationAttempt | null) {
  try {
    if (attempt) sessionStorage.setItem(KEY, JSON.stringify(attempt))
    else sessionStorage.removeItem(KEY)
  } catch {
    throw new Error(
      "Trình duyệt chưa lưu được phiên xác nhận đơn. Vui lòng cho phép lưu trữ và thử lại."
    )
  }
}

export function completedCartItems(current: CartItem[], ordered: CartItem[]) {
  const expected = new Set(ordered.map((item) => cartFingerprint([item])))
  return current
    .filter((item) => expected.has(cartFingerprint([item])))
    .map(({ productId }) => productId)
}
