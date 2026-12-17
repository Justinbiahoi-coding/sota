import { ApiClientError } from "@/lib/api/client"
import type { SouvenirProduct } from "@/lib/api/types"
import type { CartItem } from "@/lib/cart-context"
import { reviewCart } from "@/lib/cart-review"
import { expect, it } from "vitest"

const item: CartItem = {
  productId: "a",
  name: "Bưu thiếp",
  price: 50_000,
  qty: 2,
  image: "",
  inventory: 5,
}
const product: SouvenirProduct = {
  id: "a",
  name: item.name,
  museum_id: "museum",
  price: "50000",
  stock_quantity: 5,
  sku: null,
  description: null,
  currency: "VND",
  status: "published",
  created_at: "",
  updated_at: "",
}

it("identifies changed prices and shortages without mutating the buyer's cart", async () => {
  const result = await reviewCart([item], async () => ({
    ...product,
    price: "55000",
    stock_quantity: 1,
  }))
  expect(result.changes.get("a")).toEqual({ unavailable: false, price: 55_000, inventory: 1 })
  expect(result.museumId).toBe("museum")
  expect(item.qty).toBe(2)
})

it("refreshes available inventory without asking the buyer to approve an unchanged total", async () => {
  const result = await reviewCart([item], async () => ({ ...product, stock_quantity: 3 }))
  expect(result.changes.size).toBe(0)
  expect(result.stockUpdates).toEqual([{ productId: "a", inventory: 3, price: 50_000 }])
})

it("distinguishes delisted products from connection or data errors", async () => {
  const result = await reviewCart([item, { ...item, productId: "b" }], async (id) => {
    if (id === "a") throw new ApiClientError("not_found", "Not found", 404)
    return { ...product, status: "archived" }
  })
  expect([...result.changes.entries()]).toEqual([
    ["a", { unavailable: true }],
    ["b", { unavailable: true }],
  ])
  await expect(
    reviewCart([item], async () => {
      throw new TypeError("offline")
    })
  ).rejects.toThrow("offline")
  await expect(reviewCart([item], async () => ({ ...product, price: "invalid" }))).rejects.toThrow(
    "Chưa thể xác minh"
  )
})

it("rejects a group spanning two different museums", async () => {
  await expect(
    reviewCart([item, { ...item, productId: "b" }], async (id) => ({ ...product, museum_id: id }))
  ).rejects.toThrow("một bảo tàng")
})
