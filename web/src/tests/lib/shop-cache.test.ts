import {
  getCachedProductImage,
  getCachedShopCatalog,
  resetShopMediaCache,
  resolveProductImage,
  restoreShopCache,
  setCachedProductImage,
  setCachedShopCatalog,
  shopCatalogAge,
  sizedImageUrl,
} from "@/lib/shop-media"
import { requestShopCatalog, warmShopCatalog } from "@/lib/shop-warmup"
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({ museums: vi.fn(), products: vi.fn(), media: vi.fn() }))

vi.mock("@/lib/api/client", () => ({
  api: { museums: { list: mocks.museums, products: mocks.products }, media: mocks.media },
}))

const MEDIA_KEY = "sota-shop-media-v1"
const CATALOG_KEY = "sota-shop-catalog-v1"
const liveId = (n: number) => `00000000-0000-4000-8000-00000000000${n}`

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-18T10:00:00Z"))
})

afterEach(() => {
  resetShopMediaCache()
  vi.clearAllMocks()
  vi.useRealTimers()
})

describe("shop cache kept on the device", () => {
  it("asks the CDN for a smaller picture and leaves other hosts alone", () => {
    expect(sizedImageUrl("https://cdn.shopify.com/a.jpg")).toBe(
      "https://cdn.shopify.com/a.jpg?width=960"
    )
    expect(sizedImageUrl("https://cdn.shopify.com/a.jpg?v=3")).toBe(
      "https://cdn.shopify.com/a.jpg?v=3&width=960"
    )
    expect(sizedImageUrl("https://cdn.shopify.com/a.jpg?width=200")).toBe(
      "https://cdn.shopify.com/a.jpg?width=200"
    )
    expect(sizedImageUrl("https://example.test/a.jpg")).toBe("https://example.test/a.jpg")
  })

  it("remembers which picture belongs to which product across visits", async () => {
    await resolveProductImage("p1", async () => ({
      data: [{ storage_path: "https://cdn.test/p1.jpg" }],
    }))
    setCachedProductImage("p2", "https://cdn.test/p2.jpg")
    setCachedProductImage("p3", null)
    expect(localStorage.getItem(MEDIA_KEY)).toBeNull()
    vi.advanceTimersByTime(500)
    const stored = JSON.parse(localStorage.getItem(MEDIA_KEY) ?? "{}")
    // A product without a picture is asked about again next time.
    expect(stored.value).toEqual({ p1: "https://cdn.test/p1.jpg", p2: "https://cdn.test/p2.jpg" })

    const kept = localStorage.getItem(MEDIA_KEY) ?? ""
    resetShopMediaCache()
    localStorage.setItem(MEDIA_KEY, kept)
    expect(getCachedProductImage("p1").hit).toBe(false)
    restoreShopCache()
    expect(getCachedProductImage("p1")).toEqual({ hit: true, url: "https://cdn.test/p1.jpg" })
    expect(getCachedProductImage("p3").hit).toBe(false)
  })

  it("brings the catalog back and counts its age from the last answer of the backend", () => {
    expect(shopCatalogAge()).toBe(Number.POSITIVE_INFINITY)
    setCachedShopCatalog([{ id: "a" }], true)
    vi.advanceTimersByTime(30_000)
    // A picture arriving later rewrites the catalog without making it look freshly fetched.
    setCachedShopCatalog([{ id: "a", image: "x" }])
    expect(shopCatalogAge()).toBe(30_000)
    vi.advanceTimersByTime(500)
    const kept = localStorage.getItem(CATALOG_KEY) ?? ""
    expect(JSON.parse(kept).value).toEqual([{ id: "a", image: "x" }])

    resetShopMediaCache()
    expect(localStorage.getItem(CATALOG_KEY)).toBeNull()
    localStorage.setItem(CATALOG_KEY, kept)
    restoreShopCache()
    expect(getCachedShopCatalog()).toEqual([{ id: "a", image: "x" }])
    expect(shopCatalogAge()).toBe(30_500)
    setCachedShopCatalog(null)
    expect(shopCatalogAge()).toBe(Number.POSITIVE_INFINITY)
  })

  it("ignores a stored catalog that is a day old, broken or empty", () => {
    localStorage.setItem(
      CATALOG_KEY,
      JSON.stringify({ savedAt: Date.now() - 25 * 60 * 60 * 1000, value: [{ id: "old" }] })
    )
    restoreShopCache()
    expect(getCachedShopCatalog()).toBeNull()

    resetShopMediaCache()
    localStorage.setItem(CATALOG_KEY, "{not json")
    localStorage.setItem(MEDIA_KEY, JSON.stringify({ savedAt: Date.now(), value: { p9: 7 } }))
    restoreShopCache()
    expect(getCachedShopCatalog()).toBeNull()
    expect(getCachedProductImage("p9").hit).toBe(false)

    resetShopMediaCache()
    localStorage.setItem(CATALOG_KEY, JSON.stringify({ savedAt: Date.now(), value: [] }))
    restoreShopCache()
    expect(getCachedShopCatalog()).toBeNull()
  })

  it("keeps a catalog already in memory over the stored one, and restores only once", () => {
    localStorage.setItem(
      CATALOG_KEY,
      JSON.stringify({ savedAt: Date.now(), value: [{ id: "stored" }] })
    )
    setCachedShopCatalog([{ id: "memory" }])
    restoreShopCache()
    expect(getCachedShopCatalog()).toEqual([{ id: "memory" }])
    setCachedShopCatalog(null)
    restoreShopCache()
    expect(getCachedShopCatalog()).toBeNull()
  })

  it("keeps working when the browser refuses storage", () => {
    const refuse = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota")
    })
    setCachedShopCatalog([{ id: "a" }], true)
    setCachedProductImage("p1", "https://cdn.test/p1.jpg")
    expect(() => vi.advanceTimersByTime(500)).not.toThrow()
    expect(getCachedShopCatalog()).toEqual([{ id: "a" }])
    refuse.mockRestore()
  })
})

describe("head start on the shop", () => {
  beforeEach(() => {
    vi.useRealTimers()
    mocks.museums.mockResolvedValue({
      data: [{ id: "m1", slug: "national-portrait-gallery", name: "National Portrait Gallery" }],
    })
    mocks.products.mockResolvedValue({
      data: [
        { id: liveId(1), name: "Poster", price: "714000", stock_quantity: 4 },
        { id: liveId(2), name: "Postcard", price: "26000", stock_quantity: 9 },
      ],
    })
    mocks.media.mockResolvedValue({
      data: [
        {
          media_type: "image",
          is_primary: true,
          storage_path: "https://cdn.shopify.com/poster.jpg",
        },
      ],
    })
  })

  it("shares one request between callers that ask at the same time", async () => {
    const [first, second] = await Promise.all([requestShopCatalog(), requestShopCatalog()])
    expect(first).toBe(second)
    expect(mocks.museums).toHaveBeenCalledTimes(1)
    expect(mocks.products).toHaveBeenCalledWith("m1", { limit: 100 })
    expect(first.museums).toHaveLength(1)
    expect(first.loaded[0].products.map(({ name }) => name)).toEqual(["Poster", "Postcard"])
    await requestShopCatalog()
    expect(mocks.museums).toHaveBeenCalledTimes(2)
  })

  it("fills the catalog and looks up the first pictures before the visitor arrives", async () => {
    warmShopCatalog()
    warmShopCatalog()
    await vi.waitFor(() =>
      expect(getCachedShopCatalog<{ name: string }[]>()?.map(({ name }) => name)).toEqual([
        "Poster",
        "Postcard",
      ])
    )
    expect(mocks.museums).toHaveBeenCalledTimes(1)
    await vi.waitFor(() =>
      expect(getCachedProductImage(liveId(1)).url).toBe(
        "https://cdn.shopify.com/poster.jpg?width=960"
      )
    )
    expect(mocks.media).toHaveBeenCalledWith("souvenir", liveId(2))
    expect(shopCatalogAge()).toBeLessThan(5_000)

    warmShopCatalog()
    expect(mocks.museums).toHaveBeenCalledTimes(1)
  })

  it("stays silent and leaves the cache empty when the shop cannot be reached", async () => {
    mocks.museums.mockRejectedValueOnce(new Error("offline"))
    warmShopCatalog()
    await vi.waitFor(() => expect(mocks.museums).toHaveBeenCalledTimes(1))
    await Promise.resolve()
    expect(getCachedShopCatalog()).toBeNull()

    mocks.products.mockRejectedValueOnce(new Error("one museum down"))
    warmShopCatalog()
    await vi.waitFor(() => expect(mocks.products).toHaveBeenCalledTimes(1))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(getCachedShopCatalog()).toBeNull()
  })
})
