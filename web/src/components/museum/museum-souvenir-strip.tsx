"use client"

import { api } from "@/lib/api/client"
import { type ShopProduct, mergeShopCatalog, sampleShopCatalog } from "@/lib/shop-catalog"
import { SHOP_CATEGORY_LABELS, shopMuseumSlug } from "@/lib/shop-discovery"
import {
  getCachedShopCatalog,
  prefetchProductImages,
  restoreShopCache,
  setCachedShopCatalog,
} from "@/lib/shop-media"
import { formatShopPrice, isLiveProduct } from "@/lib/shop-price"
import { requestShopCatalog } from "@/lib/shop-warmup"
import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import "./museum-souvenir-strip.css"

const PLACEHOLDER_PHOTO = "/souvenirs-editorial.webp"
const SHOWN = 4
const PLACES = ["first", "second", "third", "fourth"]

function ofMuseum(catalog: ShopProduct[] | null | undefined, museumSlug: string) {
  return (catalog ?? [])
    .filter((item) => shopMuseumSlug(item.museumSlug) === museumSlug)
    .slice(0, SHOWN)
}

/** Sample souvenirs for when the shop cannot be reached. */
function samplesFor(museumSlug: string) {
  const samples = sampleShopCatalog()
  const own = ofMuseum(samples, museumSlug)
  return own.length > 0 ? own : samples.slice(0, SHOWN)
}

/** Four things from the museum's shop, at the foot of its page. */
export function MuseumSouvenirStrip({
  museumSlug,
  museumName,
}: { museumSlug: string; museumName: string }) {
  const waitsForShop = Boolean(process.env.NEXT_PUBLIC_API_URL)
  const [shelf, setShelf] = useState<{ items: ShopProduct[]; loading: boolean }>(() => {
    const known = ofMuseum(getCachedShopCatalog<ShopProduct[]>(), museumSlug)
    if (known.length > 0) return { items: known, loading: false }
    // With a shop to ask, empty places hold the row until its answer; samples would only flash and vanish.
    return waitsForShop
      ? { items: [], loading: true }
      : { items: samplesFor(museumSlug), loading: false }
  })
  const { items, loading } = shelf

  useEffect(() => {
    let active = true

    async function stock() {
      restoreShopCache()
      let catalog = getCachedShopCatalog<ShopProduct[]>()
      if (ofMuseum(catalog, museumSlug).length === 0) {
        try {
          const { loaded, failed } = await requestShopCatalog()
          catalog = mergeShopCatalog([], loaded)
          if (failed.length === 0 && catalog.length > 0) setCachedShopCatalog(catalog, true)
        } catch {
          catalog = null
        }
      }
      if (!active) return
      const found = ofMuseum(catalog, museumSlug)
      setShelf({ items: found.length > 0 ? found : samplesFor(museumSlug), loading: false })
    }

    void stock()
    return () => {
      active = false
    }
  }, [museumSlug])

  const liveIds = useMemo(
    () => items.filter((item) => isLiveProduct(item.id) && !item.image).map((item) => item.id),
    [items]
  )
  const liveKey = liveIds.join(",")

  useEffect(() => {
    if (!liveKey) return
    return prefetchProductImages(
      liveKey.split(","),
      (id) => api.media("souvenir", id),
      (id, url) => {
        setShelf((previous) => ({
          ...previous,
          items: previous.items.map((item) =>
            item.id === id
              ? { ...item, image: url ?? item.image, mediaStatus: url ? "ready" : "empty" }
              : item
          ),
        }))
      }
    )
  }, [liveKey])

  if (!loading && items.length === 0) return null

  return (
    <section
      className="sota-editorial-section sota-section-surface sota-souvenirs"
      id="qua-luu-niem"
      aria-labelledby="museum-souvenirs-title"
    >
      <div className="gallery-wrap">
        <div className="sota-section-heading">
          <h2 id="museum-souvenirs-title">Quà lưu niệm</h2>
          <Link href={`/cua-hang?museum=${museumSlug}`} className="sota-link">
            Xem cửa hàng bảo tàng <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <p className="sota-souvenirs__lead">Ấn phẩm và kỷ vật của {museumName}, giao tận nhà.</p>

        {loading ? (
          <ul className="sota-souvenirs__row" aria-busy="true" aria-label="Đang lấy quà lưu niệm">
            {PLACES.map((place) => (
              <li key={place} className="sota-souvenir" aria-hidden="true">
                <span className="sota-souvenir__photo sota-loading-surface" />
                <span className="sota-souvenir__ledge" />
                <span className="sota-skeleton-bar mt-4 h-5 w-4/5" />
                <span className="sota-skeleton-bar mt-2 h-4 w-1/3" />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="sota-souvenirs__row" data-reveal="group">
            {items.map((item) => {
              const live = isLiveProduct(item.id)
              const waiting = live && !item.image && item.mediaStatus === "loading"
              return (
                <li key={item.id}>
                  <Link href={`/cua-hang/${item.slug}`} className="sota-souvenir">
                    <span className="sota-souvenir__photo" data-cutout={live}>
                      {waiting ? (
                        <span
                          className="sota-loading-surface absolute inset-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Image
                          src={item.image || PLACEHOLDER_PHOTO}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 22vw, 46vw"
                        />
                      )}
                    </span>
                    <span className="sota-souvenir__ledge" aria-hidden="true" />
                    <h3>{item.name}</h3>
                    <p>
                      <strong>{formatShopPrice(item.price, item.id)}</strong>
                      <span>{SHOP_CATEGORY_LABELS[item.category] ?? item.category}</span>
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
