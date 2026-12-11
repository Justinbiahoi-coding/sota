export interface MediaAssetLike {
  media_type?: string
  is_primary?: boolean
  public_url?: string
  storage_bucket?: string
  storage_path?: string
}

export type MediaFetcher = (
  productId: string,
) => Promise<{ data?: MediaAssetLike[] } | null | undefined>

export interface ResolveMediaOptions {
  retries?: number
  retryDelayMs?: number
  supabaseUrl?: string
}

const DEFAULT_SUPABASE_URL = "https://onauuvsjpnmjxqxeiuvy.supabase.co"
const MAX_CONCURRENCY = 4

const resolvedMedia = new Map<string, string | null>()
const inFlightMedia = new Map<string, Promise<string | null>>()
const pendingQueue: Array<() => void> = []
let activeCount = 0
let cachedCatalog: unknown = null

function pumpQueue() {
  while (activeCount < MAX_CONCURRENCY && pendingQueue.length > 0) {
    const next = pendingQueue.shift()
    if (!next) break
    activeCount += 1
    next()
  }
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      Promise.resolve()
        .then(task)
        .then(resolve, reject)
        .finally(() => {
          activeCount = Math.max(0, activeCount - 1)
          pumpQueue()
        })
    }

    if (activeCount < MAX_CONCURRENCY) {
      activeCount += 1
      run()
    } else {
      pendingQueue.push(run)
    }
  })
}

function isHttpUrl(value?: string): boolean {
  return Boolean(value && (value.startsWith("http://") || value.startsWith("https://")))
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

/**
 * Pick the best image URL from a list of backend media assets,
 * preferring primary image assets and normalizing relative Supabase storage paths.
 */
export function selectPrimaryImageUrl(
  assets: MediaAssetLike[] | undefined | null,
  supabaseUrl?: string,
): string | null {
  if (!assets || assets.length === 0) return null

  const imageCandidates = assets.filter(
    (asset) => !asset.media_type || asset.media_type === "image",
  )
  const chosen =
    imageCandidates.find((asset) => asset.is_primary) ?? imageCandidates[0]
  if (!chosen) return null

  if (chosen.public_url && isHttpUrl(chosen.public_url)) return chosen.public_url
  if (chosen.storage_path && isHttpUrl(chosen.storage_path)) return chosen.storage_path

  if (chosen.storage_path) {
    const baseUrl =
      supabaseUrl ??
      process.env.NEXT_PUBLIC_SUPABASE_URL ??
      DEFAULT_SUPABASE_URL
    let end = baseUrl.length
    while (end > 0 && baseUrl[end - 1] === "/") end -= 1
    const base = baseUrl.slice(0, end)
    const bucket = chosen.storage_bucket || "museum-media"
    const path = chosen.storage_path.replace(/^\/+/, "")
    return `${base}/storage/v1/object/public/${bucket}/${path}`
  }

  return null
}

/** Look up a previously resolved image URL (or confirmed empty result) for a product. */
export function getCachedProductImage(productId: string): {
  hit: boolean
  url: string | null
} {
  if (!resolvedMedia.has(productId)) {
    return { hit: false, url: null }
  }
  return { hit: true, url: resolvedMedia.get(productId) ?? null }
}

/** Seed the resolved media cache (useful when product detail resolves independently). */
export function setCachedProductImage(productId: string, url: string | null) {
  resolvedMedia.set(productId, url)
}

/**
 * Resolve a single product's primary image URL with in-flight deduplication,
 * concurrency throttling, and transient-error retry.
 */
export function resolveProductImage(
  productId: string,
  fetcher: MediaFetcher,
  options: ResolveMediaOptions = {},
): Promise<string | null> {
  if (resolvedMedia.has(productId)) {
    return Promise.resolve(resolvedMedia.get(productId) ?? null)
  }

  const existing = inFlightMedia.get(productId)
  if (existing) return existing

  const retries = options.retries ?? 1
  const retryDelayMs = options.retryDelayMs ?? 250

  const promise = enqueue(async () => {
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const res = await fetcher(productId)
        const url = selectPrimaryImageUrl(res?.data, options.supabaseUrl)
        resolvedMedia.set(productId, url)
        return url
      } catch {
        if (attempt < retries && retryDelayMs > 0) {
          await sleep(retryDelayMs * (attempt + 1))
        }
      }
    }
    return null
  }).finally(() => {
    inFlightMedia.delete(productId)
  })

  inFlightMedia.set(productId, promise)
  return promise
}

/**
 * Prefetch images for visible product IDs and notify `onResolved` incrementally as each finishes.
 * Unsubscribing cancels UI notifications without aborting or discarding background cache population.
 */
export function prefetchProductImages(
  productIds: string[],
  fetcher: MediaFetcher,
  onResolved: (productId: string, url: string | null) => void,
  options: ResolveMediaOptions = {},
): () => void {
  let cancelled = false
  const seen = new Set<string>()

  for (const id of productIds) {
    if (seen.has(id)) continue
    seen.add(id)

    if (resolvedMedia.has(id)) {
      onResolved(id, resolvedMedia.get(id) ?? null)
      continue
    }

    void resolveProductImage(id, fetcher, options).then((url) => {
      if (!cancelled) onResolved(id, url)
    })
  }

  return () => {
    cancelled = true
  }
}

/** Return the cached shop product catalog for instant route/tab switches. */
export function getCachedShopCatalog<T>(): T | null {
  return cachedCatalog as T | null
}

/** Store the shop product catalog in memory for instant navigation back to `/cua-hang`. */
export function setCachedShopCatalog<T>(catalog: T | null) {
  cachedCatalog = catalog
}

/** Clear media and catalog caches plus queue state for isolated tests. */
export function resetShopMediaCache() {
  resolvedMedia.clear()
  inFlightMedia.clear()
  pendingQueue.length = 0
  activeCount = 0
  cachedCatalog = null
}
