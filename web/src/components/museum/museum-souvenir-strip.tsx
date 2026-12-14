"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ArrowRight, ShoppingBag } from "lucide-react"
import { api } from "@/lib/api/client"
import { products as initialMockProducts, type Product } from "@/lib/mock-data"
import { inferShopCategory, SHOP_CATEGORY_LABELS, shopMuseumSlug } from "@/lib/shop-discovery"
import {
  getCachedProductImage,
  getCachedShopCatalog,
  prefetchProductImages,
} from "@/lib/shop-media"
import { formatShopPrice, isLiveProduct } from "@/lib/shop-price"

function pickFallbackSouvenirs(museumSlug: string): Product[] {
  const sameMuseum = initialMockProducts.filter(
    (item) => shopMuseumSlug(item.museumSlug) === museumSlug,
  )
  return (sameMuseum.length > 0 ? sameMuseum : initialMockProducts).slice(0, 4)
}

export function MuseumSouvenirStrip({
  museumSlug,
  museumName,
}: {
  museumSlug: string
  museumName: string
}) {
  const [items, setItems] = useState<Product[]>(() => {
    const cached = getCachedShopCatalog<Product[]>()
    if (cached && cached.length > 0) {
      const matched = cached.filter((item) => shopMuseumSlug(item.museumSlug) === museumSlug)
      if (matched.length > 0) return matched.slice(0, 4)
    }
    return pickFallbackSouvenirs(museumSlug)
  })

  useEffect(() => {
    let active = true
    const cached = getCachedShopCatalog<Product[]>()
    if (cached?.some((item) => shopMuseumSlug(item.museumSlug) === museumSlug)) {
      return
    }

    async function loadLiveMuseumProducts() {
      try {
        const museumsRes = await api.museums.list({ limit: 20 })
        const matchedMuseum = (museumsRes?.data ?? []).find(
          (m) => shopMuseumSlug(m.slug) === museumSlug,
        )
        if (!matchedMuseum || !active) return

        const productsRes = await api.museums.products(matchedMuseum.id, { limit: 8 })
        const rows = (productsRes?.data ?? []).slice(0, 4)
        if (!active || rows.length === 0) return

        const mapped: Product[] = rows.map((p) => {
          const cachedMedia = getCachedProductImage(p.id)
          return {
            id: p.id,
            slug: p.id,
            name: p.name,
            price: Number(p.price) || 0,
            image: cachedMedia.url ?? "/souvenirs-editorial.webp",
            inventory: p.stock_quantity ?? 0,
            museumSlug,
            inspiredByArtifactId: null,
            category: inferShopCategory(p.name, p.sku),
            description: p.description ?? "",
          }
        })
        if (active) setItems(mapped)
      } catch {
        // Keep curated fallback souvenirs if backend is offline.
      }
    }

    void loadLiveMuseumProducts()
    return () => {
      active = false
    }
  }, [museumSlug])

  const liveIds = useMemo(
    () => items.filter((item) => isLiveProduct(item.id)).map((item) => item.id),
    [items],
  )
  const liveKey = liveIds.join(",")

  useEffect(() => {
    if (!liveKey) return
    return prefetchProductImages(
      liveKey.split(","),
      (id) => api.media("souvenir", id),
      (id, url) => {
        if (!url) return
        setItems((prev) =>
          prev.map((item) => (item.id === id ? { ...item, image: url } : item)),
        )
      },
    )
  }, [liveKey])

  if (items.length === 0) return null

  return (
    <section
      className="sota-editorial-section sota-section-surface"
      id="qua-luu-niem"
      aria-labelledby="museum-souvenirs-title"
    >
      <div className="gallery-wrap">
        <div className="sota-section-heading">
          <div>
            <p className="sota-meta">Quà lưu niệm · {museumName}</p>
            <h2 id="museum-souvenirs-title">Ấn phẩm &amp; kỷ vật bảo tàng</h2>
          </div>
          <Link href={"/cua-hang?museum=" + museumSlug} className="sota-link">
            Xem cửa hàng bảo tàng <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={"/cua-hang/" + item.slug}
                className="sota-editorial-card group block border border-[#e2e2df] bg-white p-4"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f7f7f5]">
                  <Image
                    src={item.image || "/souvenirs-editorial.webp"}
                    alt={item.name}
                    fill
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 44vw, 90vw"
                    className={
                      isLiveProduct(item.id)
                        ? "object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                        : "object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    }
                  />
                </div>
                <p className="sota-meta mt-3">
                  {SHOP_CATEGORY_LABELS[item.category] ?? item.category}
                </p>
                <h3 className="mt-1 font-heading text-xl font-medium leading-snug text-black group-hover:underline">
                  {item.name}
                </h3>
                <p className="mt-2 flex items-center justify-between font-mono text-sm font-semibold tabular-nums text-[#525252]">
                  <span>{formatShopPrice(item.price, item.id)}</span>
                  <ShoppingBag className="size-4 text-[#c81e1e]" aria-hidden="true" />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

