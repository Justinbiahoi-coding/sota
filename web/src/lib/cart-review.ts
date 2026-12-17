import { ApiClientError } from "@/lib/api/client"
import type { SouvenirProduct } from "@/lib/api/types"
import type { CartItem } from "@/lib/cart-context"

export type CartChange =
  | { unavailable: true }
  | { unavailable: false; price: number; inventory: number }

export async function reviewCart(
  items: CartItem[],
  fetchProduct: (id: string) => Promise<SouvenirProduct>
) {
  const results = await Promise.all(
    items.map(async (item) => {
      try {
        return await fetchProduct(item.productId)
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 404) return null
        throw error
      }
    })
  )
  const products = results.filter((product) => product !== null)
  const museumId = products[0]?.museum_id
  if (products.some((product) => product.museum_id !== museumId)) {
    throw new Error("Đơn hàng chỉ gồm vật phẩm của một bảo tàng. Hãy kiểm tra lại nhóm trong giỏ.")
  }

  const changes = new Map<string, CartChange>()
  const stockUpdates: Array<{ productId: string; price: number; inventory: number }> = []
  results.forEach((product, index) => {
    const item = items[index]
    if (!product || (product.status && product.status !== "published")) {
      changes.set(item.productId, { unavailable: true })
      return
    }
    const price = Number(product.price)
    const inventory = product.stock_quantity
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(inventory) || inventory < 0) {
      throw new Error("Chưa thể xác minh giá và tồn kho. Vui lòng thử lại.")
    }
    if (price !== item.price || inventory < item.qty) {
      changes.set(item.productId, { unavailable: false, price, inventory })
    } else if (inventory !== item.inventory) {
      stockUpdates.push({ productId: item.productId, price, inventory })
    }
  })
  return { museumId, changes, stockUpdates }
}
