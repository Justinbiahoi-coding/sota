"use client"

import { ContentState } from "@/components/site/content-state"
import { GalleryMasthead } from "@/components/site/gallery-masthead"
import { api } from "@/lib/api/client"
import { useCart } from "@/lib/cart-context"
import type { ProductCategory } from "@/lib/mock-data"
import {
  type ShopMuseum,
  type ShopProduct,
  loadMuseumProducts,
  mergeShopCatalog,
  sampleShopCatalog,
} from "@/lib/shop-catalog"
import {
  SHOP_CATEGORY_LABELS,
  normalizeShopText,
  shopMuseumName,
  shopMuseumSlug,
  shopSearchText,
} from "@/lib/shop-discovery"
import { getCachedShopCatalog, prefetchProductImages, setCachedShopCatalog } from "@/lib/shop-media"
import { formatShopPrice, isLiveProduct } from "@/lib/shop-price"
import {
  ArrowDown,
  Boxes,
  Check,
  ChevronDown,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import "./shop-editorial.css"

const Shop3DGallery = dynamic(
  () => import("@/components/shop/shop-gallery-3d").then((module) => module.Shop3DGallery),
  {
    ssr: false,
    loading: () => <ContentState state="loading" title="Đang mở phòng lưu niệm…" />,
  }
)

const MUSEUM_TABS: { label: string; slug: string }[] = [
  { label: "Tất cả bảo tàng", slug: "all" },
  { label: "Lịch sử Tự nhiên", slug: "lich-su-tu-nhien" },
  { label: "Hàng không & Vũ trụ", slug: "hang-khong-vu-tru" },
  { label: "Lịch sử Hoa Kỳ", slug: "lich-su-hoa-ky" },
  { label: "Phòng tranh Chân dung", slug: "phong-tranh-chan-dung" },
  { label: "Vườn Hirshhorn", slug: "hirshhorn" },
  { label: "Nghệ thuật Châu Á", slug: "nghe-thuat-chau-a" },
]

const CATEGORIES = Object.keys(SHOP_CATEGORY_LABELS) as ProductCategory[]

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
  const isFetchingBytes = hasRenderableImage && isLive && loadedImage !== product.image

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
        <p className="sota-meta mt-3">{SHOP_CATEGORY_LABELS[product.category]}</p>
        <h3>{product.name}</h3>
      </Link>
      <p className="mt-2 font-mono text-sm tabular-nums">
        {formatShopPrice(product.price, product.id)}
      </p>
      <button
        type="button"
        onClick={handleAdd}
        disabled={quantity >= product.inventory}
        className="gallery-action gallery-action-muted mt-4 w-full"
        aria-label={
          quantity >= product.inventory
            ? (product.inventory ? "Đã chọn hết số lượng " : "Hết hàng ") + product.name
            : "Thêm vào giỏ: " + product.name
        }
      >
        {added ? (
          <Check className="hidden size-4 sm:block" aria-hidden="true" />
        ) : (
          <ShoppingBag className="hidden size-4 sm:block" aria-hidden="true" />
        )}
        {product.inventory === 0
          ? "Hết hàng"
          : quantity >= product.inventory
            ? "Đã chọn hết"
            : added
              ? "Thêm một món"
              : "Thêm vào giỏ"}
      </button>
      {added && (
        <p className="sr-only" role="status">
          Đã thêm {product.name} vào giỏ hàng.
        </p>
      )}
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
  const selectedMuseum = shopMuseumSlug(museumParam)

  function setSelectedMuseum(slug: string) {
    const url = new URL(window.location.href)
    if (slug === "all") url.searchParams.delete("museum")
    else url.searchParams.set("museum", slug)
    window.history.replaceState(null, "", url)
  }
  const [category, setCategory] = useState<ProductCategory | "all">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc" | "name-asc">(
    "default"
  )
  const [view, setView] = useState<"grid" | "gallery">("grid")
  const [filtersOpen, setFiltersOpen] = useState(false)

  const cachedCatalog = getCachedShopCatalog<ShopProduct[]>()
  const hasApiConfigured = Boolean(process.env.NEXT_PUBLIC_API_URL)
  const [liveProducts, setLiveProducts] = useState<ShopProduct[]>(
    () => cachedCatalog ?? (hasApiConfigured ? [] : sampleShopCatalog())
  )
  const [isLoading, setIsLoading] = useState(!cachedCatalog)
  const [catalogError, setCatalogError] = useState(false)
  const [failedMuseums, setFailedMuseums] = useState<ShopMuseum[]>([])
  const [request, setRequest] = useState<{ retryMuseums?: ShopMuseum[] }>({})
  const [catalogComplete, setCatalogComplete] = useState(false)

  // Progressive loading chunk limit
  const [visibleCount, setVisibleCount] = useState(CHUNK_SIZE)
  const loadMoreRef = useRef<HTMLDivElement>(null)

  // Reset chunk count whenever filters change — intentional sync reset, not a loop
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisibleCount(CHUNK_SIZE)
  }, [selectedMuseum, category, searchQuery, sortBy])

  useEffect(() => {
    let active = true

    async function loadCatalog() {
      try {
        const targets = request.retryMuseums ?? (await api.museums.list({ limit: 20 })).data
        if (!targets.length && !hasApiConfigured) return
        const { loaded, failed } = await loadMuseumProducts(targets, (id) =>
          api.museums.products(id, { limit: 100 })
        )
        if (!active) return

        const failedSlugs = new Set(failed.map(({ slug }) => shopMuseumSlug(slug)))
        setLiveProducts((previous) => {
          const retained = request.retryMuseums
            ? previous
            : previous.filter(
                ({ id, museumSlug }) =>
                  isLiveProduct(id) && failedSlugs.has(shopMuseumSlug(museumSlug))
              )
          return mergeShopCatalog(retained, loaded)
        })
        setFailedMuseums(failed)
        setCatalogComplete(!failed.length)
      } catch {
        if (!active) return
        setCatalogError(hasApiConfigured)
        setLiveProducts((previous) => (previous.length ? previous : sampleShopCatalog()))
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadCatalog()
    return () => {
      active = false
    }
  }, [hasApiConfigured, request])

  useEffect(() => {
    if (catalogComplete) setCachedShopCatalog(liveProducts)
  }, [catalogComplete, liveProducts])

  const museumProducts = useMemo(
    () =>
      selectedMuseum === "all"
        ? liveProducts
        : liveProducts.filter(({ museumSlug }) => shopMuseumSlug(museumSlug) === selectedMuseum),
    [liveProducts, selectedMuseum]
  )

  const indexedProducts = useMemo(
    () =>
      museumProducts.map((product) => ({
        product,
        text: shopSearchText(product, product.sourceMuseumName),
      })),
    [museumProducts]
  )

  const filtered = useMemo(() => {
    const query = normalizeShopText(searchQuery)
    const terms = query ? query.split(" ") : []
    const list = indexedProducts
      .filter(
        ({ product, text }) =>
          (category === "all" || product.category === category) &&
          terms.every((term) => text.includes(term))
      )
      .map(({ product }) => product)

    if (sortBy === "price-asc") return list.sort((a, b) => a.price - b.price)
    if (sortBy === "price-desc") return list.sort((a, b) => b.price - a.price)
    if (sortBy === "name-asc") return list.sort((a, b) => a.name.localeCompare(b.name, "vi"))
    return list
  }, [indexedProducts, category, searchQuery, sortBy])

  // Progressive slice of visible products
  const visibleProducts = useMemo(() => {
    return filtered.slice(0, visibleCount)
  }, [filtered, visibleCount])

  const pendingIds = useMemo(
    () =>
      visibleProducts
        .filter((p) => isLiveProduct(p.id) && p.mediaStatus === "loading")
        .map((p) => p.id),
    [visibleProducts]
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
            const nextStatus = url ? "ready" : "empty"
            if (item.image === nextImage && item.mediaStatus === nextStatus) return item
            changed = true
            return { ...item, image: nextImage, mediaStatus: nextStatus } satisfies ShopProduct
          })
          return changed ? next : prev
        })
      }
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

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<ProductCategory, number>> = {}
    for (const product of museumProducts) {
      counts[product.category] = (counts[product.category] ?? 0) + 1
    }
    return counts
  }, [museumProducts])

  const museumName = shopMuseumName(selectedMuseum)
  const activeFilterCount =
    Number(selectedMuseum !== "all") + Number(category !== "all") + Number(sortBy !== "default")
  const filtersActive = Boolean(searchQuery || activeFilterCount)
  const incompleteSelection = failedMuseums.some(
    ({ slug }) => selectedMuseum === "all" || shopMuseumSlug(slug) === selectedMuseum
  )

  function retryCatalog() {
    setCatalogError(false)
    setIsLoading(true)
    setRequest(failedMuseums.length ? { retryMuseums: failedMuseums } : {})
  }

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
            <h1 className="gallery-title">
              Cửa hàng <em>lưu niệm</em>
            </h1>
            <p className="gallery-lead">
              Bưu thiếp, sách nghệ thuật và quà tặng từ các bộ sưu tập Smithsonian.
            </p>
            <a href="#bo-suu-tap" className="gallery-action">
              Xem bộ sưu tập <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="sota-shop-vitrine__image">
            <Image
              src="/souvenirs-editorial.webp"
              alt="Bưu thiếp nghệ thuật và sách trưng bày của cửa hàng lưu niệm"
              fill
              sizes="(min-width: 768px) 56vw, 92vw"
              preload
            />
          </div>
        </div>
      </header>
      <section
        id="bo-suu-tap"
        className="gallery-wrap sota-shop-catalog"
        aria-labelledby="catalog-title"
      >
        <h2 id="catalog-title" className="sr-only">
          Danh mục lưu niệm
        </h2>
        <div className="sota-catalog-toolbar">
          <div className="sota-catalog-field sota-catalog-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="gallery-control w-full"
              aria-label="Tìm quà lưu niệm"
              placeholder="Tìm quà lưu niệm…"
            />
            {searchQuery && (
              <button
                type="button"
                className="sota-search-clear"
                aria-label="Xóa từ khóa"
                onClick={() => setSearchQuery("")}
              >
                <X size={17} />
              </button>
            )}
          </div>
          <button
            type="button"
            className="gallery-control sota-catalog-toggle"
            aria-expanded={filtersOpen}
            aria-controls="shop-catalog-filters"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            Lọc
            {activeFilterCount > 0 && (
              <span className="sota-catalog-filter-count">{activeFilterCount}</span>
            )}
          </button>
          <div id="shop-catalog-filters" className="sota-catalog-filters" data-open={filtersOpen}>
            <label className="sota-catalog-field">
              <span className="sr-only">Bảo tàng</span>
              <select
                value={selectedMuseum}
                onChange={(event) => setSelectedMuseum(event.target.value)}
                className="gallery-control"
              >
                {MUSEUM_TABS.map(({ slug, label }) => (
                  <option key={slug} value={slug}>
                    {label}
                  </option>
                ))}
                {!MUSEUM_TABS.some(({ slug }) => slug === selectedMuseum) && (
                  <option value={selectedMuseum}>{museumName ?? "Bảo tàng đã chọn"}</option>
                )}
              </select>
            </label>
            <label className="sota-catalog-field">
              <span className="sr-only">Sắp xếp sản phẩm</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as typeof sortBy)}
                className="gallery-control"
              >
                <option value="default">Sắp xếp</option>
                <option value="price-asc">Giá tăng dần</option>
                <option value="price-desc">Giá giảm dần</option>
                <option value="name-asc">Tên A–Z</option>
              </select>
            </label>
            <label className="sota-catalog-field sota-catalog-category">
              <span className="sr-only">Danh mục</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as typeof category)}
                className="gallery-control"
              >
                <option value="all">Mọi danh mục ({museumProducts.length})</option>
                {CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {SHOP_CATEGORY_LABELS[value]} ({categoryCounts[value] ?? 0})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="sota-catalog-summary">
          <p role="status">
            {isLoading
              ? "Đang kiểm tra danh mục…"
              : `${filtered.length} vật phẩm${incompleteSelection ? " đã tải" : ""}`}
          </p>
          {filtersActive && (
            <button type="button" className="sota-link" onClick={resetFilters}>
              Xóa bộ lọc
            </button>
          )}
          <button
            type="button"
            className="sota-link ml-auto"
            onClick={() => setView(view === "gallery" ? "grid" : "gallery")}
            aria-pressed={view === "gallery"}
          >
            <Boxes size={16} aria-hidden="true" />{" "}
            {view === "gallery" ? "Về danh mục" : "Xem phòng 3D"}
          </button>
        </div>

        {(catalogError || failedMuseums.length > 0) && (
          <div className="sota-catalog-notice">
            <div role={catalogError ? "alert" : "status"}>
              <p className="sota-catalog-notice__title">
                {catalogError
                  ? "Chưa tải được danh mục mới nhất"
                  : "Một số bộ sưu tập chưa tải được"}
              </p>
              <p>
                {catalogError
                  ? "Bạn vẫn có thể xem vật phẩm đang có sẵn."
                  : failedMuseums
                      .map(({ slug, name }) => shopMuseumName(slug) ?? name ?? slug)
                      .join(" · ")}
              </p>
            </div>
            <button
              type="button"
              className="gallery-action gallery-action-muted"
              onClick={retryCatalog}
              disabled={isLoading}
            >
              {isLoading ? "Đang thử lại…" : "Thử lại"}
            </button>
          </div>
        )}

        {view === "gallery" ? (
          <Shop3DGallery products={filtered} />
        ) : isLoading && filtered.length === 0 ? (
          <CatalogSkeletonGrid />
        ) : filtered.length === 0 ? (
          !incompleteSelection &&
          !catalogError && (
            <ContentState
              state="empty"
              title="Không tìm thấy vật phẩm"
              action={
                filtersActive && (
                  <button
                    type="button"
                    className="gallery-action gallery-action-muted"
                    onClick={resetFilters}
                  >
                    Xóa bộ lọc
                  </button>
                )
              }
            >
              {filtersActive
                ? "Thử tên khác hoặc thay đổi bộ lọc."
                : "Danh mục hiện chưa có vật phẩm."}
            </ContentState>
          )
        ) : (
          <>
            <div className="sota-product-grid">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            {hasMore && (
              <div className="sota-catalog-more" ref={loadMoreRef}>
                <button
                  type="button"
                  className="gallery-action gallery-action-muted"
                  onClick={() =>
                    setVisibleCount((value) => Math.min(value + CHUNK_SIZE, filtered.length))
                  }
                >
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
        <div className="gallery-page">
          <GalleryMasthead title="Cửa hàng lưu niệm" />
          <div className="gallery-wrap py-8">
            <ContentState state="loading" title="Đang tải cửa hàng…" />
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  )
}
