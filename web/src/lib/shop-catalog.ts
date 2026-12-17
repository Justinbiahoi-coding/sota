import type { Museum, SouvenirProduct } from "@/lib/api/types"
import { type Product, products as samples } from "@/lib/mock-data"
import { inferShopCategory, shopMuseumSlug } from "@/lib/shop-discovery"
import { getCachedProductImage } from "@/lib/shop-media"
import { isLiveProduct } from "@/lib/shop-price"

export type ShopMuseum = Pick<Museum, "id" | "slug" | "name">
export type ShopProduct = Product & {
  mediaStatus?: "loading" | "ready" | "empty"
  sourceMuseumName?: string
}

type MuseumProducts = { museum: ShopMuseum; products: ShopProduct[] }

export function sampleShopCatalog(): ShopProduct[] {
  return samples.map((product) => ({ ...product, mediaStatus: "ready" }))
}

function toShopProduct(product: SouvenirProduct, museum: ShopMuseum): ShopProduct {
  const cached = getCachedProductImage(product.id)
  const sample = isLiveProduct(product.id) ? undefined : samples.find(({ id }) => id === product.id)
  const image = cached.url ?? sample?.image ?? ""
  return {
    id: product.id,
    slug: product.id,
    name: product.name,
    price: Number(product.price) || 0,
    image,
    mediaStatus: image ? "ready" : !cached.hit && isLiveProduct(product.id) ? "loading" : "empty",
    inventory: product.stock_quantity ?? 0,
    museumSlug: shopMuseumSlug(museum.slug),
    sourceMuseumName: museum.name,
    inspiredByArtifactId: null,
    category: inferShopCategory(product.name, product.sku),
    description: product.description ?? "",
  }
}

export async function loadMuseumProducts(
  museums: ShopMuseum[],
  fetchProducts: (museumId: string) => Promise<{ data: SouvenirProduct[] }>
) {
  const results = await Promise.all(
    museums.map(async (museum) => {
      try {
        const response = await fetchProducts(museum.id)
        return { museum, products: response.data.map((product) => toShopProduct(product, museum)) }
      } catch {
        return { museum }
      }
    })
  )

  const loaded: MuseumProducts[] = []
  const failed: ShopMuseum[] = []
  for (const result of results) {
    if (result.products) loaded.push({ museum: result.museum, products: result.products })
    else failed.push(result.museum)
  }
  return { loaded, failed }
}

export function mergeShopCatalog(previous: ShopProduct[], loaded: MuseumProducts[]) {
  const refreshed = new Set(loaded.map(({ museum }) => shopMuseumSlug(museum.slug)))
  return [
    ...previous.filter(({ museumSlug }) => !refreshed.has(shopMuseumSlug(museumSlug))),
    ...loaded.flatMap(({ products }) => products),
  ]
}
