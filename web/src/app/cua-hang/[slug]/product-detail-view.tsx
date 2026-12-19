"use client"

import { ProductAddToCart } from "@/components/shop/product-add-to-cart"
import { RelatedProducts } from "@/components/shop/related-products"
import { api } from "@/lib/api/client"
import { type MuseumSlug, museumAccents } from "@/lib/discovery"
import { type Product, artifactById } from "@/lib/mock-data"
import { museumVisits } from "@/lib/museum-visit"
import {
  SHOP_CATEGORY_LABELS,
  inferShopCategory,
  shopMuseumName,
  shopMuseumSlug,
} from "@/lib/shop-discovery"
import { getCachedProductImage, resolveProductImage } from "@/lib/shop-media"
import { formatShopPrice, isLiveProduct } from "@/lib/shop-price"
import { Check, Landmark, Maximize2, Share2, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react"
import "../shop-editorial.css"

/** A loupe: the photograph enlarges around the pointer. */
function magnify(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty(
    "--zoom-x",
    (((event.clientX - box.left) / box.width) * 100).toFixed(1) + "%"
  )
  event.currentTarget.style.setProperty(
    "--zoom-y",
    (((event.clientY - box.top) / box.height) * 100).toFixed(1) + "%"
  )
}

export function ProductDetailView({
  slug,
  initialProduct,
}: {
  slug: string
  initialProduct: Product | null
}) {
  const [product, setProduct] = useState<Product | null>(initialProduct)
  const [loading, setLoading] = useState(!initialProduct && isLiveProduct(slug))
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [failedImage, setFailedImage] = useState("")
  const [copiedLink, setCopiedLink] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!isLiveProduct(slug)) return
    let active = true
    async function loadLiveProduct() {
      try {
        const res = await api.products.get(slug)
        if (!active || !res?.data) return
        const p = res.data
        const cached = getCachedProductImage(p.id)
        // show the product as soon as it arrives; the photo and the museum name follow
        setProduct({
          id: p.id,
          slug: p.id,
          name: p.name,
          price: Number(p.price) || 0,
          image: cached.url || initialProduct?.image || "",
          inventory: p.stock_quantity ?? 0,
          museumSlug: initialProduct?.museumSlug ?? "",
          inspiredByArtifactId: null,
          category: inferShopCategory(p.name, p.sku),
          description: p.description ?? "",
        })
        setLoadFailed(false)
        setLoading(false)

        const [imageUrl, museumList] = await Promise.all([
          cached.hit
            ? Promise.resolve(cached.url)
            : resolveProductImage(p.id, (id) => api.media("souvenir", id)).catch(() => null),
          api.museums.list({ limit: 100 }).catch(() => null),
        ])
        if (!active) return
        const apiSlug = museumList?.data.find((museum) => museum.id === p.museum_id)?.slug
        setProduct(
          (current) =>
            current && {
              ...current,
              image: imageUrl || current.image,
              // the catalog stores the Vietnamese slug; use the same one so one museum is one cart group
              museumSlug: apiSlug ? shopMuseumSlug(apiSlug) : current.museumSlug,
            }
        )
      } catch {
        if (active) setLoadFailed(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadLiveProduct()
    return () => {
      active = false
    }
  }, [slug, initialProduct, attempt])

  if (!product) {
    return (
      <div className="gallery-page py-12">
        <div className="gallery-wrap gallery-sheet p-7 text-center sm:p-12">
          <h1 className="font-heading text-4xl font-semibold text-black">
            {loading
              ? "Đang tải vật phẩm…"
              : loadFailed
                ? "Chưa tải được vật phẩm"
                : "Không tìm thấy vật phẩm"}
          </h1>
          {!loading && loadFailed && (
            <p role="alert" className="mt-3 text-stone-600">
              Kết nối tới cửa hàng đang gián đoạn. Vật phẩm vẫn còn, bạn thử lại sau ít giây nhé.
            </p>
          )}
          {!loading && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {loadFailed && (
                <button
                  type="button"
                  className="gallery-action"
                  onClick={() => {
                    setLoading(true)
                    setAttempt((n) => n + 1)
                  }}
                >
                  Thử lại
                </button>
              )}
              <Link href="/cua-hang" className={loadFailed ? "sota-link" : "gallery-action"}>
                Về cửa hàng
              </Link>
            </div>
          )}
        </div>
      </div>
    )
  }

  const imageSrc = product.image && failedImage !== product.image ? product.image : ""
  const viMuseumSlug = shopMuseumSlug(product.museumSlug)
  const museumName = shopMuseumName(viMuseumSlug) ?? "Bảo tàng Smithsonian"
  const inspiredBy = product.inspiredByArtifactId
    ? artifactById(product.inspiredByArtifactId)
    : null
  const hasMuseumPage = museumVisits.some((m) => m.slug === viMuseumSlug)
  const museumHref = hasMuseumPage ? `/bao-tang/${viMuseumSlug}` : "/kham-pha"

  function handleCopyLink() {
    const done = () => {
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(window.location.href)
        .then(done, () => window.prompt("Sao chép liên kết vật phẩm:", window.location.href))
    } else {
      // no clipboard API on plain-HTTP previews: let the visitor copy it by hand
      window.prompt("Sao chép liên kết vật phẩm:", window.location.href)
    }
  }

  return (
    <section
      className="gallery-page sota-shop-detail py-7 md:py-12"
      style={{ "--accent": museumAccents[viMuseumSlug as MuseumSlug]?.accent } as CSSProperties}
    >
      <div className="gallery-wrap">
        <nav
          aria-label="Đường dẫn"
          className="mb-6 flex min-h-11 flex-wrap items-center gap-2 text-sm text-[#525252]"
        >
          <Link
            href="/cua-hang"
            className="font-bold text-black underline-offset-4 hover:text-[#c81e1e] hover:underline"
          >
            Cửa hàng
          </Link>
          {viMuseumSlug && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={"/cua-hang?museum=" + viMuseumSlug}
                className="underline-offset-4 hover:text-black hover:underline"
              >
                {museumName}
              </Link>
            </>
          )}
        </nav>
        <div className="grid items-start gap-7 lg:grid-cols-[1.12fr_1fr] lg:gap-16">
          <button
            type="button"
            aria-label="Phóng to ảnh sản phẩm"
            aria-haspopup="dialog"
            disabled={!imageSrc}
            onClick={() => dialog.current?.showModal()}
            onPointerMove={magnify}
            className="sota-shop-detail__vitrine gallery-enter group relative isolate block overflow-hidden cursor-pointer"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              {imageSrc ? (
                <Image
                  src={imageSrc}
                  alt={product.name}
                  fill
                  preload
                  onError={() => setFailedImage(product.image)}
                  sizes="(max-width: 1023px) 90vw, 45vw"
                  className="sota-shop-detail__photo object-contain"
                />
              ) : (
                <div
                  className="sota-photo-pending absolute inset-0 grid place-items-center text-sm text-stone-500"
                  role="img"
                  aria-label={product.name}
                >
                  Ảnh vật phẩm đang cập nhật
                </div>
              )}
            </div>
            <span className="absolute bottom-5 right-5 flex size-10 items-center justify-center border border-black bg-black text-white transition-colors group-hover:bg-[#c81e1e] group-hover:border-[#c81e1e]">
              <Maximize2 className="size-4" />
            </span>
          </button>

          <div className="sota-shop-detail__label gallery-enter">
            <p className="gallery-kicker">
              {SHOP_CATEGORY_LABELS[product.category]}
              {!isLiveProduct(product.id) && " · Mẫu minh họa"}
            </p>
            <h1 className="gallery-title !text-[clamp(2.7rem,5vw,5.6rem)]">{product.name}</h1>
            <p className="mt-5 font-mono text-xl font-semibold tabular-nums">
              {formatShopPrice(product.price, product.id)}
            </p>
            {product.description && (
              <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-stone-600">
                {product.description}
              </p>
            )}
            <div className="mt-6 border-y border-[#e5e5e5] py-5">
              <ProductAddToCart product={product} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="flex items-center gap-2 font-semibold text-black">
                <Landmark className="size-4 text-[#c81e1e]" />
                {museumName}
              </span>
              {viMuseumSlug && (
                <Link
                  href={museumHref}
                  className="text-xs font-bold text-black underline underline-offset-4 hover:text-[#c81e1e]"
                >
                  Tham quan bảo tàng
                </Link>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-[#525252] underline-offset-4 hover:text-black hover:underline cursor-pointer"
              >
                {copiedLink ? (
                  <Check className="size-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Share2 className="size-3.5" aria-hidden="true" />
                )}
                {copiedLink ? "Đã sao chép liên kết" : "Sao chép liên kết"}
              </button>
            </div>
            {copiedLink && (
              <p className="sr-only" role="status">
                Đã sao chép liên kết vật phẩm.
              </p>
            )}
            {inspiredBy && (
              <p className="mt-4 text-sm text-stone-600">
                Lấy cảm hứng từ{" "}
                <Link
                  href={museumHref}
                  className="font-semibold text-black underline underline-offset-4 hover:text-[#c81e1e]"
                >
                  {inspiredBy.title}
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
      <RelatedProducts currentId={product.id} museumSlug={viMuseumSlug} museumName={museumName} />
      <dialog
        ref={dialog}
        aria-label="Ảnh sản phẩm"
        className="fixed inset-0 m-auto w-[min(92vw,64rem)] max-w-none overflow-visible border border-black bg-black p-3 backdrop:bg-black/80 sm:p-5"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
      >
        <div className="relative h-[min(72dvh,48rem)]">
          {imageSrc && (
            <Image src={imageSrc} alt={product.name} fill sizes="90vw" className="object-contain" />
          )}
        </div>
        <button
          type="button"
          className="gallery-icon-button absolute right-3 top-3"
          aria-label="Đóng ảnh"
          onClick={() => dialog.current?.close()}
        >
          <X className="size-4" />
        </button>
      </dialog>
    </section>
  )
}
