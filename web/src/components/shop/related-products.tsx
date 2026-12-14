"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ArrowRight } from "lucide-react"
import { api } from "@/lib/api/client"
import { products as initialMockProducts, type Product } from "@/lib/mock-data"
import { inferShopCategory, SHOP_CATEGORY_LABELS, shopMuseumSlug } from "@/lib/shop-discovery"
import {
  getCachedProductImage,
  getCachedShopCatalog,
  prefetchProductImages,
} from "@/lib/shop-media"
import { formatShopPrice, isLiveProduct } from "@/lib/shop-price"

function pickRelatedFallback(currentId: string, museumSlug: string): Product[] {
  const sameMuseum = initialMockProducts.filter(
    (item) => item.id !== currentId && (!museumSlug || shopMuseumSlug(item.museumSlug) === museumSlug),
  )
  const pool =
    sameMuseum.length > 0
      ? sameMuseum
      : initialMockProducts.filter((item) => item.id !== currentId)
  return pool.slice(0, 4)
}

export function RelatedProducts({
  currentId,
  museumSlug,
  museumName,
}: {
  currentId: string
  museumSlug: string
  museumName: string
}) {
  const [items, setItems] = useState<Product[]>(() => {
    const cached = getCachedShopCatalog<Product[]>()
    if (cached && cached.length > 0) {
      const sameMuseum = cached.filter(
        (item) =>
          item.id !== currentId &&
          (!museumSlug || shopMuseumSlug(item.museumSlug) === museumSlug),
      )
      if (sameMuseum.length > 0) return sameMuseum.slice(0, 4)
    }
    return pickRelatedFallback(currentId, museumSlug)
  })

  useEffect(() => {
    let active = true
    const cached = getCachedShopCatalog<Product[]>()
    if (
      cached?.some(
        (item) =>
          item.id !== currentId &&
          (!museumSlug || shopMuseumSlug(item.museumSlug) === museumSlug),
      )
    ) {
      return
    }

    async function loadRelated() {
      try {
        const museumsRes = await api.museums.list({ limit: 20 })
        const matched = (museumsRes?.data ?? []).find(
          (m) => shopMuseumSlug(m.slug) === museumSlug,
        )
        if (!matched || !active) return

        const productsRes = await api.museums.products(matched.id, { limit: 12 })
        const rows = (productsRes?.data ?? [])
          .filter((row) => row.id !== currentId)
          .slice(0, 4)
        if (!active || rows.length === 0) return

        const mapped: Product[] = rows.map((p) => {
          const cachedImg = getCachedProductImage(p.id)
          return {
            id: p.id,
            slug: p.id,
            name: p.name,
            price: Number(p.price) || 0,
            image: cachedImg.url ?? "/souvenirs-editorial.webp",
            inventory: p.stock_quantity ?? 0,
            museumSlug,
            inspiredByArtifactId: null,
            category: inferShopCategory(p.name, p.sku),
            description: p.description ?? "",
          }
        })
        if (active) setItems(mapped)
      } catch {
        // Keep local fallback products when backend is unavailable.
      }
    }

    void loadRelated()
    return () => {
      active = false
    }
  }, [currentId, museumSlug])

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
      className="gallery-wrap mt-14 border-t border-[#e5e5e5] pt-10"
      aria-labelledby="related-products-title"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="gallery-kicker">Cùng bảo tàng</p>
          <h2 id="related-products-title" className="font-heading text-3xl font-semibold text-black">
            Vật phẩm từ {museumName}
          </h2>
        </div>
        <Link
          href={museumSlug ? `/cua-hang?museum=${museumSlug}` : "/cua-hang"}
          className="sota-link"
        >
          Xem tất cả vật phẩm <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={"/cua-hang/" + item.slug}
              className="group block border border-[#e5e5e5] bg-white p-4 transition-colors hover:border-black"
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
              <p className="mt-2 font-mono text-sm font-semibold tabular-nums text-[#525252]">
                {formatShopPrice(item.price, item.id)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

