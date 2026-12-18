import {
  getCachedProductImage,
  getCachedShopCatalog,
  prefetchProductImages,
  resetShopMediaCache,
  resolveProductImage,
  selectPrimaryImageUrl,
  setCachedProductImage,
  setCachedShopCatalog,
} from "@/lib/shop-media"
import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => {
  resetShopMediaCache()
  vi.unstubAllEnvs()
})

describe("shop-media helper", () => {
  it("selects primary image assets and resolves absolute or Supabase paths", () => {
    expect(selectPrimaryImageUrl(undefined)).toBeNull()
    expect(selectPrimaryImageUrl([])).toBeNull()
    expect(selectPrimaryImageUrl([{ media_type: "video", storage_path: "clip.mp4" }])).toBeNull()

    expect(
      selectPrimaryImageUrl([
        { media_type: "video", is_primary: true, public_url: "https://cdn.test/v.mp4" },
        { media_type: "image", is_primary: false, public_url: "https://cdn.test/secondary.jpg" },
        { media_type: "image", is_primary: true, public_url: "https://cdn.test/primary.jpg" },
      ])
    ).toBe("https://cdn.test/primary.jpg")

    expect(selectPrimaryImageUrl([{ storage_path: "https://cdn.shopify.com/mug.jpg" }])).toBe(
      "https://cdn.shopify.com/mug.jpg?width=960"
    )

    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://sb.example.com///")
    expect(
      selectPrimaryImageUrl([{ storage_bucket: "museum-media", storage_path: "//items/mug.webp" }])
    ).toBe("https://sb.example.com/storage/v1/object/public/museum-media/items/mug.webp")

    expect(
      selectPrimaryImageUrl([{ storage_path: "items/mug.webp" }], "https://sb.example.com")
    ).toBe("https://sb.example.com/storage/v1/object/public/museum-media/items/mug.webp")

    expect(selectPrimaryImageUrl([{ media_type: "image" }])).toBeNull()
  })

  it("caches resolved images, deduplicates concurrent fetches, and stores catalog snapshots", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      data: [{ media_type: "image", is_primary: true, storage_path: "https://cdn.test/1.jpg" }],
    })

    const [a, b] = await Promise.all([
      resolveProductImage("p-1", fetcher),
      resolveProductImage("p-1", fetcher),
    ])
    expect(a).toBe("https://cdn.test/1.jpg")
    expect(b).toBe("https://cdn.test/1.jpg")
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(getCachedProductImage("p-1")).toEqual({ hit: true, url: "https://cdn.test/1.jpg" })
    expect(await resolveProductImage("p-1", fetcher)).toBe("https://cdn.test/1.jpg")
    expect(fetcher).toHaveBeenCalledTimes(1)

    setCachedProductImage("p-2", null)
    expect(getCachedProductImage("p-2")).toEqual({ hit: true, url: null })

    setCachedShopCatalog([{ id: "p-1" }])
    expect(getCachedShopCatalog()).toEqual([{ id: "p-1" }])
  })

  it("caps concurrency at 6 simultaneous media requests", async () => {
    let active = 0
    let maxActive = 0
    const resolvers: Array<() => void> = []

    const fetcher = vi.fn().mockImplementation(
      (id: string) =>
        new Promise((resolve) => {
          active += 1
          maxActive = Math.max(maxActive, active)
          resolvers.push(() => {
            active -= 1
            resolve({ data: [{ media_type: "image", storage_path: `https://cdn.test/${id}.jpg` }] })
          })
        })
    )

    const ids = Array.from({ length: 10 }, (_, idx) => `p-${idx}`)
    const promises = ids.map((id) => resolveProductImage(id, fetcher))

    await Promise.resolve()
    expect(maxActive).toBe(6)
    expect(fetcher).toHaveBeenCalledTimes(6)

    while (resolvers.length > 0 || active > 0) {
      const release = resolvers.shift()
      if (release) release()
      await Promise.resolve()
      await Promise.resolve()
    }

    const urls = await Promise.all(promises)
    expect(urls).toHaveLength(10)
    expect(maxActive).toBeLessThanOrEqual(6)
  })

  it("retries transient failures and avoids poisoning cache on persistent error", async () => {
    const transient = vi
      .fn()
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce({ data: [{ storage_path: "https://cdn.test/ok.jpg" }] })

    const recovered = await resolveProductImage("p-retry", transient, {
      retries: 1,
      retryDelayMs: 0,
    })
    expect(recovered).toBe("https://cdn.test/ok.jpg")
    expect(transient).toHaveBeenCalledTimes(2)

    const failing = vi.fn().mockRejectedValue(new Error("network down"))
    const failed = await resolveProductImage("p-fail", failing, {
      retries: 1,
      retryDelayMs: 0,
    })
    expect(failed).toBeNull()
    expect(failing).toHaveBeenCalledTimes(2)
    expect(getCachedProductImage("p-fail")).toEqual({ hit: false, url: null })
  })

  it("keeps background cache population alive after unsubscribe so re-subscribing never drops images", async () => {
    let releaseFirst!: () => void
    const firstPromise = new Promise<{ data: Array<{ storage_path: string }> }>((resolve) => {
      releaseFirst = () => resolve({ data: [{ storage_path: "https://cdn.test/first.jpg" }] })
    })
    const fetcher = vi.fn((id: string) =>
      id === "p-a"
        ? firstPromise
        : Promise.resolve({ data: [{ storage_path: `https://cdn.test/${id}.jpg` }] })
    )

    const firstSubscriber = vi.fn()
    const unsubscribe = prefetchProductImages(["p-a", "p-a"], fetcher, firstSubscriber, {
      retryDelayMs: 0,
    })
    unsubscribe()

    releaseFirst()
    await firstPromise
    await new Promise((r) => setTimeout(r, 0))
    expect(firstSubscriber).not.toHaveBeenCalled()

    const secondSubscriber = vi.fn()
    prefetchProductImages(["p-a", "p-b"], fetcher, secondSubscriber, { retryDelayMs: 0 })
    await new Promise((r) => setTimeout(r, 0))

    expect(secondSubscriber).toHaveBeenCalledWith("p-a", "https://cdn.test/first.jpg")
    expect(secondSubscriber).toHaveBeenCalledWith("p-b", "https://cdn.test/p-b.jpg")
    expect(fetcher).toHaveBeenCalledTimes(2)
  })
})
