import {
  cartFingerprint,
  isSandboxPaymentUrl,
  readVnpayDraft,
  saveVnpayDraft,
  vnpayOrderId,
  vnpayResultHref,
} from "@/lib/vnpay-checkout"
// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest"

const id = "ec90895e-efa1-4f6a-8f88-63c340e4de61"
afterEach(() => sessionStorage.clear())

it("normalizes a provider reference and builds a local status link", () => {
  expect(vnpayOrderId(id.replaceAll("-", "").toUpperCase())).toBe(id)
  expect(vnpayOrderId(id)).toBe(id)
  expect(vnpayOrderId("https://example.org")).toBeNull()
  expect(vnpayOrderId(null)).toBeNull()
  expect(vnpayResultHref(id)).toBe(`/gio-hang/ket-qua-vnpay?order=${id}`)
})

it("restricts navigation to the sandbox payment endpoint", () => {
  expect(
    isSandboxPaymentUrl("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=123")
  ).toBe(true)
  expect(isSandboxPaymentUrl("https://sandbox.vnpayment.vn.example/paymentv2/vpcpay.html")).toBe(
    false
  )
  expect(isSandboxPaymentUrl("https://sandbox.vnpayment.vn/other")).toBe(false)
  expect(isSandboxPaymentUrl("https://u@sandbox.vnpayment.vn/paymentv2/vpcpay.html")).toBe(false)
  expect(isSandboxPaymentUrl("/relative")).toBe(false)
})

it("retains a checkout reference on the same tab without shipping data", () => {
  const one = { productId: "item-one", price: 30, qty: 1 }
  const two = { productId: "item-two", price: 26, qty: 2 }
  const fingerprint = cartFingerprint([one, two])
  expect(fingerprint).toBe(cartFingerprint([two, one]))
  expect(readVnpayDraft()).toBeNull()
  saveVnpayDraft({ cartId: id, fingerprint, orderId: id })
  expect(readVnpayDraft()).toEqual({ cartId: id, fingerprint, orderId: id })
  sessionStorage.setItem("sota_vnpay_checkout", "{")
  expect(readVnpayDraft()).toBeNull()
  saveVnpayDraft(null)
  expect(readVnpayDraft()).toBeNull()
})
