import { restoreCart } from "@/lib/cart-storage"
import { products } from "@/lib/mock-data"
import { expect, it } from "vitest"

const item = {
  productId: "live-one",
  name: "Bưu thiếp",
  price: 50000,
  qty: 2,
  image: "/good.webp",
  inventory: 4,
}

it("retains valid rows while repairing or discarding unusable legacy values", () => {
  const restored = restoreCart(
    JSON.stringify([
      null,
      item,
      { productId: "missing", qty: 1 },
      { ...item, productId: "bad", price: -1 },
    ])
  )
  expect(restored.items).toEqual([item])
  expect(restored.recovered).toBe(true)
  expect(restoreCart(JSON.stringify([item])).recovered).toBe(false)
  const { qty, ...details } = item
  expect(restoreCart(JSON.stringify([{ qty, ...details }])).recovered).toBe(false)
})

it("bounds quantities, merges duplicate lines, and repairs image fallbacks", () => {
  const { items } = restoreCart(JSON.stringify([item, { ...item, qty: 3 }]))
  expect(items).toHaveLength(1)
  expect(items[0].qty).toBe(4)
  expect(
    restoreCart(
      JSON.stringify([{ ...item, inventory: undefined, qty: 9000, image: "javascript:bad" }])
    ).items[0]
  ).toMatchObject({ qty: 999, image: "/souvenirs-editorial.webp" })
  expect(restoreCart(JSON.stringify([{ ...item, inventory: 0 }])).items[0].qty).toBe(2)
})

it("handles invalid JSON and resolves known legacy sample details", () => {
  expect(restoreCart(null)).toEqual({ items: [], recovered: false })
  expect(restoreCart("{")).toEqual({ items: [], recovered: true })
  expect(restoreCart("{}").items).toEqual([])
  expect(
    restoreCart(JSON.stringify([{ productId: products[0].id, qty: 1 }])).items[0]
  ).toMatchObject({ name: products[0].name, image: products[0].image, price: products[0].price })
})
