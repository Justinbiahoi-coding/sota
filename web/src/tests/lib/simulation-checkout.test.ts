import { products } from "@/lib/mock-data"
import {
  completedCartItems,
  readSimulationAttempt,
  saveSimulationAttempt,
} from "@/lib/simulation-checkout"
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest"

const line = { ...products[0], productId: products[0].id, qty: 1 }
const attempt = {
  cartId: "cart-one",
  items: [line],
  shipping: { shipping_name: "Khách", shipping_phone: "0000000000", shipping_address: "Mẫu" },
}
afterEach(() => {
  sessionStorage.clear()
  vi.restoreAllMocks()
})

it("retains the original request across reload and only removes matching cart lines", () => {
  expect(readSimulationAttempt()).toBeNull()
  saveSimulationAttempt(attempt)
  expect(readSimulationAttempt()).toEqual(attempt)
  expect(completedCartItems([line, { ...line, productId: "other" }], [line])).toEqual([
    line.productId,
  ])
  expect(completedCartItems([{ ...line, qty: 3 }], [line])).toEqual([])
  saveSimulationAttempt(null)
  expect(readSimulationAttempt()).toBeNull()
})

it("ignores damaged attempts and reports restricted storage before submitting", () => {
  sessionStorage.setItem("sota_simulation_checkout", "{")
  expect(readSimulationAttempt()).toBeNull()
  sessionStorage.setItem("sota_simulation_checkout", JSON.stringify({ ...attempt, items: [null] }))
  expect(readSimulationAttempt()).toBeNull()
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked")
  })
  expect(() => saveSimulationAttempt(attempt)).toThrow("chưa lưu được phiên")
})
