import { api } from "@/lib/api/client"
import {
  type ShopMuseum,
  type ShopProduct,
  loadMuseumProducts,
  mergeShopCatalog,
} from "@/lib/shop-catalog"
import {
  getCachedShopCatalog,
  resolveProductImage,
  restoreShopCache,
  setCachedShopCatalog,
} from "@/lib/shop-media"
import { isLiveProduct } from "@/lib/shop-price"

type CatalogAnswer = Awaited<ReturnType<typeof loadMuseumProducts>> & { museums: ShopMuseum[] }

let inFlight: Promise<CatalogAnswer> | undefined

/**
 * The whole souvenir catalog: the museum list, then every museum's products side by side.
 * Callers that ask while a request is on its way share that request.
 */
export function requestShopCatalog(): Promise<CatalogAnswer> {
  inFlight ??= (async () => {
    const museums: ShopMuseum[] = (await api.museums.list({ limit: 20 })).data
    const answer = await loadMuseumProducts(museums, (id) =>
      api.museums.products(id, { limit: 100 })
    )
    return { museums, ...answer }
  })().finally(() => {
    inFlight = undefined
  })
  return inFlight
}

/** How many pictures to look up ahead of the visitor: the first screen of the shop. */
const FIRST_SCREEN = 8

/**
 * Starts loading the shop before the visitor gets there, for example while the pointer rests on its link.
 * Does nothing when the catalog is already known.
 */
export function warmShopCatalog() {
  restoreShopCache()
  if (getCachedShopCatalog<ShopProduct[]>()?.length || inFlight) return
  requestShopCatalog()
    .then(({ loaded, failed }) => {
      if (failed.length) return
      const catalog = mergeShopCatalog([], loaded)
      if (!catalog.length) return
      setCachedShopCatalog(catalog, true)
      for (const { id } of catalog
        .filter((product) => isLiveProduct(product.id))
        .slice(0, FIRST_SCREEN)) {
        void resolveProductImage(id, (productId) => api.media("souvenir", productId))
      }
    })
    .catch(() => {
      // The shop page reports a catalog that cannot be reached; a failed head start stays silent.
    })
}
