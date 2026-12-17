import type { SouvenirProduct } from "@/lib/api/types"
import { loadMuseumProducts, mergeShopCatalog, sampleShopCatalog } from "@/lib/shop-catalog"
import { resetShopMediaCache, setCachedProductImage } from "@/lib/shop-media"
import { afterEach, expect, it, vi } from "vitest"

const museums = [
  { id: "m1", slug: "national-museum-of-asian-art", name: "Asian Art" },
  { id: "m2", slug: "national-air-and-space-museum", name: "Air and Space" },
]
const item: SouvenirProduct = {
  id: "283c7236-7ffe-41a5-9764-efec41842f4a",
  museum_id: "m1",
  name: "Boxed Notecards",
  sku: null,
  description: null,
  price: "320000",
  currency: "VND",
  stock_quantity: 4,
  status: "published",
  created_at: "",
  updated_at: "",
}

afterEach(resetShopMediaCache)

it("retains successful lists and reports failed museums independently", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce({ data: [item] })
    .mockRejectedValueOnce(new Error("offline"))
  setCachedProductImage(item.id, "/good.webp")
  const result = await loadMuseumProducts(museums, fetch)
  expect(result.failed).toEqual([museums[1]])
  expect(result.loaded[0].products[0]).toMatchObject({
    category: "Postcard",
    price: 320000,
    museumSlug: "nghe-thuat-chau-a",
    sourceMuseumName: "Asian Art",
    image: "/good.webp",
    mediaStatus: "ready",
    inventory: 4,
    description: "",
  })
})

it("treats a successful empty list as authoritative and preserves the other museum", async () => {
  const initial = await loadMuseumProducts(museums, async (id) => ({
    data: [{ ...item, id: id === "m1" ? item.id : "ef594b8d-4cb7-49ca-b2a5-82cb56da90fb" }],
  }))
  const refreshed = await loadMuseumProducts([museums[0]], async () => ({ data: [] }))
  expect(initial.loaded[0].products[0].mediaStatus).toBe("loading")
  expect(refreshed.failed).toEqual([])
  expect(
    mergeShopCatalog(
      initial.loaded.flatMap(({ products }) => products),
      refreshed.loaded
    )
  ).toEqual(initial.loaded[1].products)
})

it("uses sample images for known offline products and honors an empty media cache", async () => {
  const sample = sampleShopCatalog()[0]
  setCachedProductImage(item.id, null)
  const result = await loadMuseumProducts([museums[0]], async () => ({
    data: [item, { ...item, id: sample.id }],
  }))
  expect(result.loaded[0].products.map(({ mediaStatus, image }) => [mediaStatus, image])).toEqual([
    ["empty", ""],
    ["ready", sample.image],
  ])
})
