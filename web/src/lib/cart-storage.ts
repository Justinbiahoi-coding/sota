import type { CartItem } from "@/lib/cart-context"
import { products } from "@/lib/mock-data"

const MAX_QUANTITY = 999

function nonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
}

function safeImage(value: unknown) {
  if (typeof value !== "string") return ""
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return value
  try {
    return new URL(value).protocol === "https:" ? value : ""
  } catch {
    return ""
  }
}

export function restoreCart(raw: string | null): { items: CartItem[]; recovered: boolean } {
  if (!raw) return { items: [], recovered: false }
  try {
    const saved: unknown = JSON.parse(raw)
    if (!Array.isArray(saved)) return { items: [], recovered: true }
    const items = new Map<string, CartItem>()
    for (const row of saved) {
      if (!row || typeof row !== "object") continue
      const id = typeof row.productId === "string" ? row.productId.trim() : ""
      const sample = products.find((product) => product.id === id)
      const name = typeof row.name === "string" ? row.name.trim() : sample?.name
      const price = row.price ?? sample?.price
      if (
        !id ||
        !name ||
        !nonNegativeNumber(price) ||
        !Number.isSafeInteger(row.qty) ||
        row.qty < 1
      )
        continue
      const inventory =
        Number.isSafeInteger(row.inventory) && row.inventory >= 0 ? row.inventory : undefined
      const existing = items.get(id)
      const qty = Math.min((existing?.qty ?? 0) + row.qty, MAX_QUANTITY, inventory || MAX_QUANTITY)
      items.set(id, {
        productId: id,
        name,
        price,
        qty,
        image: safeImage(row.image) || sample?.image || "/souvenirs-editorial.webp",
        museumSlug: typeof row.museumSlug === "string" ? row.museumSlug : sample?.museumSlug,
        ...(inventory !== undefined ? { inventory } : {}),
      })
    }
    const result = [...items.values()]
    const unchanged =
      saved.length === result.length &&
      result.every(
        (item, index) =>
          saved[index] && Object.entries(item).every(([key, value]) => saved[index][key] === value)
      )
    return { items: result, recovered: !unchanged }
  } catch {
    return { items: [], recovered: true }
  }
}
