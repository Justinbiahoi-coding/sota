"use client"

import Image from "next/image"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useState, useEffect, useMemo, useRef, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import {
  ShoppingBag,
  Check,
  Boxes,
  Search,
  X,
  ChevronDown,
  ArrowDown,
} from "lucide-react"
import { useCart } from "@/lib/cart-context"
import {
  products as initialMockProducts,
  museums as mockMuseums,
  type Product,
  type ProductCategory,
} from "@/lib/mock-data"
import { api } from "@/lib/api/client"
import { formatShopPrice, isLiveProduct } from "@/lib/shop-price"
import {
  getCachedProductImage,
  getCachedShopCatalog,
  prefetchProductImages,
  setCachedShopCatalog,
} from "@/lib/shop-media"
import { ContentState } from "@/components/site/content-state"
import { GalleryMasthead } from "@/components/site/gallery-masthead"
import "./shop-editorial.css"

const Shop3DGallery = dynamic(() => import("@/components/shop/shop-gallery-3d").then((module) => module.Shop3DGallery), {
  ssr: false,
  loading: () => <ContentState state="loading" title="Đang mở phòng lưu niệm…" />,
})

const VI_TO_DB_SLUG: Record<string, string> = {
  "lich-su-tu-nhien": "national-museum-of-natural-history",
  "hang-khong-vu-tru": "national-air-and-space-museum",
  "lich-su-hoa-ky": "national-museum-of-american-history",
  "phong-tranh-chan-dung": "national-portrait-gallery",
  "hirshhorn": "hirshhorn-museum-and-sculpture-garden",
  "nghe-thuat-chau-a": "national-museum-of-asian-art",
}

const DB_TO_VI_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(VI_TO_DB_SLUG).map(([vi, db]) => [db, vi])
)

const MUSEUM_NAMES: Record<string, string> = {
  "lich-su-tu-nhien": "Bảo tàng Lịch sử Tự nhiên",
  "hang-khong-vu-tru": "Bảo tàng Hàng không & Vũ trụ",
  "lich-su-hoa-ky": "Bảo tàng Lịch sử Hoa Kỳ",
  "phong-tranh-chan-dung": "Phòng tranh Chân dung",
  "hirshhorn": "Vườn Điêu khắc Hirshhorn",
  "nghe-thuat-chau-a": "Bảo tàng Nghệ thuật Châu Á",
  "national-museum-of-natural-history": "Bảo tàng Lịch sử Tự nhiên",
  "national-air-and-space-museum": "Bảo tàng Hàng không & Vũ trụ",
  "national-museum-of-american-history": "Bảo tàng Lịch sử Hoa Kỳ",
  "national-portrait-gallery": "Phòng tranh Chân dung",
  "hirshhorn-museum-and-sculpture-garden": "Vườn Điêu khắc Hirshhorn",
  "national-museum-of-asian-art": "Bảo tàng Nghệ thuật Châu Á",
}

const MUSEUM_TABS: { label: string; slug: string }[] = [
  { label: "Tất cả bảo tàng", slug: "all" },
  { label: "Lịch sử Tự nhiên", slug: "lich-su-tu-nhien" },
  { label: "Hàng không & Vũ trụ", slug: "hang-khong-vu-tru" },
  { label: "Lịch sử Hoa Kỳ", slug: "lich-su-hoa-ky" },
  { label: "Phòng tranh Chân dung", slug: "phong-tranh-chan-dung" },
  { label: "Vườn Hirshhorn", slug: "hirshhorn" },
  { label: "Nghệ thuật Châu Á", slug: "nghe-thuat-chau-a" },
]

const CATEGORIES: { label: string; value: ProductCategory | "all" }[] = [
  { label: "Tất cả", value: "all" },
  { label: "Bưu thiếp nghệ thuật", value: "Postcard" },
  { label: "Sách mỹ thuật & Nghiên cứu", value: "Sách nghệ thuật" },
  { label: "Mô hình & Cổ vật", value: "Lưu niệm" },
  { label: "Thời trang cao cấp", value: "Thời trang" },
]

type MediaStatus = "loading" | "ready" | "empty"
type ShopProduct = Product & { mediaStatus?: MediaStatus }

function mockCatalogList(): ShopProduct[] {
  return initialMockProducts.map((product) => ({
    ...product,
    mediaStatus: "ready",
  }))
}

function deriveCategory(name: string, sku?: string | null): ProductCategory {
  const text = `${name} ${sku ?? ""}`.toLowerCase()
  if (text.includes("postcard") || text.includes("thiệp") || text.includes("bưu thiếp") || text.includes("print") || text.includes("card")) {
    return "Postcard"
  }
  if (text.includes("book") || text.includes("sách") || text.includes("guide") || text.includes("chuyên khảo") || text.includes("tạp chí")) {
    return "Sách nghệ thuật"
  }
  if (text.includes("hoodie") || text.includes("shirt") || text.includes("sweatshirt") || text.includes("pullover") || text.includes("silk") || text.includes("lụa") || text.includes("áo") || text.includes("t-shirt") || text.includes("apparel") || text.includes("tote")) {
    return "Thời trang"
  }
  return "Lưu niệm"
}

function ProductCard({ product }: { product: ShopProduct }) {
  const { addItem, items } = useCart()
  const quantity = items.find((item) => item.productId === product.id)?.qty ?? 0
  const [addedAtQuantity, setAddedAtQuantity] = useState(0)
  const [loadedImage, setLoadedImage] = useState("")
  const [failedImage, setFailedImage] = useState("")
  const added = addedAtQuantity > 0 && quantity === addedAtQuantity
  const isLive = isLiveProduct(product.id)
  const isPendingMedia = product.mediaStatus === "loading"
  const hasRenderableImage =
    !isPendingMedia && Boolean(product.image) && failedImage !== product.image
  const isFetchingBytes =
    hasRenderableImage && isLive && loadedImage !== product.image

  function handleAdd() {
    if (quantity >= product.inventory) return
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image || "/souvenirs-editorial.webp",
      museumSlug: product.museumSlug,
      inventory: product.inventory,
    })
    setAddedAtQuantity(quantity + 1)
  }

  return (
    <article className="sota-product-card">
      <Link href={"/cua-hang/" + product.slug} className="sota-product-link">
        <div
          className={
            "sota-product-media" +
            (hasRenderableImage && isLive ? " sota-product-media--studio" : "") +
            (isPendingMedia || isFetchingBytes ? " sota-product-media--loading" : "")
          }
        >
          {isPendingMedia ? (
            <span className="sr-only">Đang tải ảnh {product.name}</span>
          ) : hasRenderableImage ? (
            <Image
              src={product.image}
              alt=""
              fill
              sizes="(max-width: 639px) 45vw, (max-width: 1023px) 31vw, 23vw"
              className={isLive ? "object-contain p-2" : "object-cover"}
              onLoad={() => setLoadedImage(product.image)}
              onError={() => setFailedImage(product.image)}
            />
          ) : (
            <span className="px-3 text-center text-sm text-[#525252]">Ảnh đang cập nhật</span>
          )}
        </div>
        <p className="sota-meta mt-3">{product.category}</p>
        <h3>{product.name}</h3>
      </Link>
      <p className="mt-2 font-mono text-sm tabular-nums">{formatShopPrice(product.price, product.id)}</p>
      <button
        type="button"
        onClick={handleAdd}
        disabled={quantity >= product.inventory}
        className="gallery-action gallery-action-muted mt-4 w-full"
        aria-label={quantity >= product.inventory
          ? (product.inventory ? "Đã chọn hết số lượng " : "Hết hàng ") + product.name
          : "Thêm vào giỏ: " + product.name}
      >
        {added ? <Check className="hidden size-4 sm:block" aria-hidden="true" /> : <ShoppingBag className="hidden size-4 sm:block" aria-hidden="true" />}
        {product.inventory === 0 ? "Hết hàng" : quantity >= product.inventory ? "Đã chọn hết" : added ? "Thêm một món" : "Thêm vào giỏ"}
      </button>
      {added && <p className="sr-only" role="status">Đã thêm {product.name} vào giỏ hàng.</p>}
    </article>
  )
}

const CHUNK_SIZE = 8 // Progressive load step

function CatalogSkeletonGrid() {
  return (
    <div className="sota-product-grid" aria-busy="true" aria-label="Đang tải danh mục sản phẩm">
      {Array.from({ length: CHUNK_SIZE }, (_, idx) => (
        <div key={idx} className="sota-product-card sota-product-card--skeleton" aria-hidden="true">
          <div className="sota-product-link">
            <div className="sota-product-media sota-product-media--loading" />
            <span className="sota-skeleton-bar mt-3 h-3 w-20" />
            <span className="sota-skeleton-bar mt-2 h-6 w-4/5" />
          </div>
          <span className="sota-skeleton-bar mt-3 h-4 w-24" />
          <span className="sota-skeleton-bar mt-4 h-11 w-full" />
        </div>
      ))}
    </div>
  )
}

function ShopContent() {
  const searchParams = useSearchParams()
  const museumParam = searchParams.get("museum") ?? "all"
  const selectedMuseum = DB_TO_VI_SLUG[museumParam] ?? museumParam

  function setSelectedMuseum(slug: string) {
    const url = new URL(window.location.href)
    if (slug === "all") url.searchParams.delete("museum")
    else url.searchParams.set("museum", slug)
    window.history.replaceState(null, "", url)
  }
  const [category, setCategory] = useState<ProductCategory | "all">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc" | "name-asc">("default")
  const [view, setView] = useState<"grid" | "gallery">("grid")

  const cachedCatalog = getCachedShopCatalog<ShopProduct[]>()
  const hasApiConfigured = Boolean(process.env.NEXT_PUBLIC_API_URL)
  const [liveProducts, setLiveProducts] = useState<ShopProduct[]>(
    () => cachedCatalog ?? (hasApiConfigured ? [] : mockCatalogList()),
  )
  const [isLoading, setIsLoading] = useState(!cachedCatalog)
  const [catalogError, setCatalogError] = useState(false)
  const [request, setRequest] = useState(0)

  // Progressive loading chunk limit
  const [visibleCount, setVisibleCount] = useState(CHUNK_SIZE)
  const loadMoreRef = useRef<HTMLDivElement>(null)

  // Reset chunk count whenever filters change — sync state reset, not an effect side-effect
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setVisibleCount(CHUNK_SIZE) }, [selectedMuseum, category, searchQuery, sortBy])

  // Load museum catalog with full pagination limit and clean fallback when offline
  useEffect(() => {
    let active = true

    async function loadLiveProducts() {
      try {
        const museumsRes = await api.museums.list({ limit: 20 })
        const museumList = museumsRes?.data ?? []
        if (museumList.length === 0) {
          if (active) {
            setLiveProducts((prev) => (prev.length > 0 ? prev : mockCatalogList()))
            setIsLoading(false)
          }
          return
        }

        // Fetch full product lists for all museums in parallel
        const productResponses = await Promise.all(
          museumList.map(async (m) => {
            try {
              const res = await api.museums.products(m.id, { limit: 100 })
              return (res?.data ?? []).map((p) => ({
                ...p,
                museumSlug: DB_TO_VI_SLUG[m.slug] ?? m.slug,
                museumDbSlug: m.slug,
              }))
            } catch {
              return []
            }
          }),
        )

        const flatProducts = productResponses.flat()
        if (!active) return

        if (flatProducts.length > 0) {
          const mapped: ShopProduct[] = flatProducts.map((p) => {
            const cached = getCachedProductImage(p.id)
            const liveItem = isLiveProduct(p.id)
            const initialMatch = liveItem
              ? undefined
              : initialMockProducts.find(
                  (m) => m.name.toLowerCase() === p.name.toLowerCase() || m.id === p.id,
                )
            const image = cached.hit ? (cached.url ?? "") : (initialMatch?.image ?? "")
            const mediaStatus: MediaStatus = cached.hit
              ? (cached.url ? "ready" : "empty")
              : image
                ? "ready"
                : liveItem
                  ? "loading"
                  : "empty"

            return {
              id: p.id,
              slug: p.id,
              name: p.name,
              price: Number(p.price) || 0,
              image,
              mediaStatus,
              inventory: p.stock_quantity ?? 0,
              museumSlug: p.museumSlug,
              inspiredByArtifactId: null,
              category: deriveCategory(p.name, p.sku),
              description: p.description ?? "",
            }
          })

          setCachedShopCatalog(mapped)
          setLiveProducts(mapped)
          setCatalogError(false)
          setIsLoading(false)
        } else {
          setLiveProducts((prev) => (prev.length > 0 ? prev : mockCatalogList()))
          setIsLoading(false)
        }
      } catch {
        if (active) {
          setCatalogError(Boolean(process.env.NEXT_PUBLIC_API_URL))
          setLiveProducts((prev) => (prev.length > 0 ? prev : mockCatalogList()))
          setIsLoading(false)
        }
      }
    }

    void loadLiveProducts()
    return () => {
      active = false
    }
  }, [request])

  // Filter products by selected museum, category, search, and sort
  const filtered = useMemo(() => {
    let list = liveProducts

    // Museum filtering (Bảo tàng -> Cửa hàng flow)
    if (selectedMuseum !== "all") {
      const dbSlug = VI_TO_DB_SLUG[selectedMuseum] ?? selectedMuseum
      list = list.filter(
        (p) =>
          p.museumSlug === selectedMuseum ||
          p.museumSlug === dbSlug ||
          DB_TO_VI_SLUG[p.museumSlug] === selectedMuseum
      )
    }

    // Category filter
    if (category !== "all") {
      list = list.filter((p) => p.category === category)
    }

    // Search query filter
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (MUSEUM_NAMES[p.museumSlug] ?? "").toLowerCase().includes(q)
      )
    }

    // Sorting
    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price)
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price)
    } else if (sortBy === "name-asc") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, "vi"))
    }

    return list
  }, [liveProducts, selectedMuseum, category, searchQuery, sortBy])

  // Progressive slice of visible products
  const visibleProducts = useMemo(() => {
    return filtered.slice(0, visibleCount)
  }, [filtered, visibleCount])

  const pendingIds = useMemo(
    () =>
      visibleProducts
        .filter((p) => isLiveProduct(p.id) && p.mediaStatus === "loading")
        .map((p) => p.id),
    [visibleProducts],
  )
  const pendingKey = pendingIds.join(",")

  // Incremental, concurrency-limited media enrichment; never drops results across scrolls/filter updates
  useEffect(() => {
    if (!pendingKey) return
    const ids = pendingKey.split(",")
    return prefetchProductImages(
      ids,
      (id) => api.media("souvenir", id),
      (id, url) => {
        setLiveProducts((prev) => {
          let changed = false
          const next = prev.map((item) => {
            if (item.id !== id) return item
            const nextImage = url ?? ""
            const nextStatus: MediaStatus = url ? "ready" : "empty"
            if (item.image === nextImage && item.mediaStatus === nextStatus) return item
            changed = true
            return { ...item, image: nextImage, mediaStatus: nextStatus }
          })
          if (changed) {
            setCachedShopCatalog(next)
            return next
          }
          return prev
        })
      },
    )
  }, [pendingKey])

  const hasMore = visibleCount < filtered.length

  // Infinite Scroll Observer: triggers next batch as user scrolls near bottom
  useEffect(() => {
    if (!hasMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + CHUNK_SIZE, filtered.length))
        }
      },
      { rootMargin: "300px" }
    )

    const target = loadMoreRef.current
    if (target) observer.observe(target)
    return () => {
      if (target) observer.unobserve(target)
    }
  }, [hasMore, filtered.length])

  // Count items per category under current museum
  const categoryCounts = useMemo(() => {
    const list = selectedMuseum === "all"
      ? liveProducts
      : liveProducts.filter(
          (p) =>
            p.museumSlug === selectedMuseum ||
            p.museumSlug === (VI_TO_DB_SLUG[selectedMuseum] ?? selectedMuseum) ||
            DB_TO_VI_SLUG[p.museumSlug] === selectedMuseum
        )

    const counts: Record<string, number> = { all: list.length }
    for (const p of list) {
      counts[p.category] = (counts[p.category] ?? 0) + 1
    }
    return counts
  }, [liveProducts, selectedMuseum])

  const museumName = MUSEUM_NAMES[selectedMuseum] ?? mockMuseums.find((m) => m.slug === selectedMuseum)?.name
  const filtersActive = Boolean(searchQuery || selectedMuseum !== "all" || category !== "all" || sortBy !== "default")

  function resetFilters() {
    setSearchQuery("")
    setCategory("all")
    setSortBy("default")
    setSelectedMuseum("all")
  }

  return (
    <div className="gallery-page sota-shop">
      <header className="sota-shop-vitrine">
        <div className="gallery-wrap sota-shop-vitrine__inner">
          <div className="gallery-enter" data-enter>
            <h1 className="gallery-title">Cửa hàng <em>lưu niệm</em></h1>
            <p className="gallery-lead">Bưu thiếp, sách nghệ thuật và quà tặng lấy cảm hứng từ các bộ sưu tập Smithsonian.</p>
            <a href="#bo-suu-tap" className="gallery-action">Xem bộ sưu tập <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <div className="sota-shop-vitrine__image">
            <Image src="/souvenirs-editorial.webp" alt="Bưu thiếp nghệ thuật và sách trưng bày của cửa hàng lưu niệm" fill
              sizes="(min-width: 768px) 56vw, 92vw" preload />
          </div>
        </div>
      </header>
      <section id="bo-suu-tap" className="gallery-wrap sota-shop-catalog" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="sr-only">Danh mục lưu niệm</h2>
        <div className="sota-catalog-toolbar">
          <div className="sota-catalog-field sota-catalog-search">
            <Search size={18} aria-hidden="true" />
            <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)}
              className="gallery-control w-full" aria-label="Tìm quà lưu niệm" placeholder="Tìm quà lưu niệm…" />
            {searchQuery && <button type="button" className="sota-search-clear" aria-label="Xóa từ khóa" onClick={() => setSearchQuery("")}><X size={17} /></button>}
          </div>
          <label className="sota-catalog-field">
            <span className="sr-only">Bảo tàng</span>
            <select value={selectedMuseum} onChange={(event) => setSelectedMuseum(event.target.value)} className="gallery-control">
              {MUSEUM_TABS.map(({ slug, label }) => <option key={slug} value={slug}>{label}</option>)}
              {!MUSEUM_TABS.some(({ slug }) => slug === selectedMuseum) && <option value={selectedMuseum}>{museumName ?? "Bảo tàng đã chọn"}</option>}
            </select>
          </label>
          <label className="sota-catalog-field">
            <span className="sr-only">Sắp xếp sản phẩm</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} className="gallery-control">
              <option value="default">Sắp xếp</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
              <option value="name-asc">Tên A–Z</option>
            </select>
          </label>
          <label className="sota-catalog-field sota-catalog-category">
            <span className="sr-only">Danh mục</span>
            <select value={category} onChange={(event) => setCategory(event.target.value as typeof category)} className="gallery-control">
              {CATEGORIES.map(({ label, value }) => (
                <option key={value} value={value}>{value === "all" ? "Mọi danh mục" : label} ({categoryCounts[value] ?? 0})</option>
              ))}
            </select>
          </label>
        </div>

        <div className="sota-catalog-summary">
          <p role="status">{isLoading ? "Đang kiểm tra danh mục…" : filtered.length + " vật phẩm"}</p>
          {filtersActive && <button type="button" className="sota-link" onClick={resetFilters}>Xóa bộ lọc</button>}
          <button type="button" className="sota-link ml-auto" onClick={() => setView(view === "gallery" ? "grid" : "gallery")} aria-pressed={view === "gallery"}>
            <Boxes size={16} aria-hidden="true" /> {view === "gallery" ? "Về danh mục" : "Xem phòng 3D"}
          </button>
        </div>

        {catalogError && (
          <ContentState state="error" title="Chưa tải được danh mục mới nhất"
            action={<button type="button" className="gallery-action gallery-action-muted" onClick={() => {
              setCatalogError(false)
              setIsLoading(true)
              setRequest((value) => value + 1)
            }}>Thử lại</button>}>
            Bạn vẫn có thể xem danh mục đang lưu.
          </ContentState>
        )}

        {view === "gallery" ? <Shop3DGallery products={filtered} />
          : isLoading && filtered.length === 0 ? (
            <CatalogSkeletonGrid />
          ) : filtered.length === 0 ? (
            <ContentState state="empty" title="Không tìm thấy vật phẩm"
              action={filtersActive && <button type="button" className="gallery-action gallery-action-muted" onClick={resetFilters}>Xóa bộ lọc</button>}>
              Thử tên khác hoặc thay đổi bộ lọc.
            </ContentState>
          ) : (
            <>
              <div className="sota-product-grid">
                {visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
              {hasMore && (
                <div className="sota-catalog-more" ref={loadMoreRef}>
                  <button type="button" className="gallery-action gallery-action-muted" onClick={() => setVisibleCount((value) => Math.min(value + CHUNK_SIZE, filtered.length))}>
                    Xem thêm vật phẩm <ChevronDown size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          )}
      </section>
    </div>
  )
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="gallery-page"><GalleryMasthead title="Cửa hàng lưu niệm" />
          <div className="gallery-wrap py-8"><ContentState state="loading" title="Đang tải cửa hàng…" /></div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  )
}
