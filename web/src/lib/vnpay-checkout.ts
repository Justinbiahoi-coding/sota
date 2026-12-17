const RETURN_PATH = "/gio-hang/ket-qua-vnpay"
const DRAFT_KEY = "sota_vnpay_checkout"

type VnpayDraft = { fingerprint: string; cartId: string; orderId?: string }

export function readVnpayDraft(): VnpayDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const draft = JSON.parse(raw) as Partial<VnpayDraft> | null
    if (!draft || typeof draft.fingerprint !== "string" || typeof draft.cartId !== "string")
      return null
    return {
      fingerprint: draft.fingerprint,
      cartId: draft.cartId,
      orderId: vnpayOrderId(draft.orderId ?? null) ?? undefined,
    }
  } catch {
    return null
  }
}

export function saveVnpayDraft(draft: VnpayDraft | null) {
  try {
    if (draft) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    else sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // Session storage can be disabled while checkout still works.
  }
}

export function cartFingerprint(items: { productId: string; price: number; qty: number }[]) {
  return items
    .map(({ productId, price, qty }) => `${productId}:${price}:${qty}`)
    .sort()
    .join(",")
}

export function vnpayOrderId(reference: string | null) {
  const parts =
    /^([a-f0-9]{8})-?([a-f0-9]{4})-?([a-f0-9]{4})-?([a-f0-9]{4})-?([a-f0-9]{12})$/i.exec(
      reference ?? ""
    )
  return parts ? parts.slice(1).join("-").toLowerCase() : null
}

export function vnpayResultHref(orderId: string) {
  return `${RETURN_PATH}?order=${encodeURIComponent(orderId)}`
}

export function isSandboxPaymentUrl(value: string) {
  try {
    const url = new URL(value)
    return (
      url.origin === "https://sandbox.vnpayment.vn" &&
      url.pathname === "/paymentv2/vpcpay.html" &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}
