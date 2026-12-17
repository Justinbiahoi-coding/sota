"use client"

import { products } from "@/lib/mock-data"
import Link from "next/link"
import { useRef, useState } from "react"

const ITEMS = products.slice(0, 8)
const PER_PAGE = 4

const fmtPrice = (cents: number) => (cents === 0 ? "Miễn phí" : `$${(cents / 100).toFixed(2)}`)

export function PfShopReviews() {
  const [page, setPage] = useState(0)
  const totalPages = Math.ceil(ITEMS.length / PER_PAGE)
  const wheelCooldown = useRef(false)

  const go = (dir: 1 | -1) => setPage((p) => Math.max(0, Math.min(totalPages - 1, p + dir)))

  const onWheel = (e: React.WheelEvent) => {
    const dx = Math.abs(e.deltaX)
    const dy = Math.abs(e.deltaY)
    if (dx < 5 && dy < 5) return
    if (dy > dx * 2) return
    e.preventDefault()
    if (wheelCooldown.current) return
    wheelCooldown.current = true
    go(e.deltaX > 0 ? 1 : -1)
    setTimeout(() => {
      wheelCooldown.current = false
    }, 500)
  }

  const slice = ITEMS.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)

  return (
    <div className="pf-sr-root">
      <style>{`
        .pf-sr-root {
          background: #fff; color: #1a1a1a;
          font-family: "Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
          position: relative; isolation: isolate; z-index: 1;
        }
        .pf-sr-wrap { max-width: 1360px; margin: 0 auto; padding: 0 4rem 4rem; }

        .pf-sr-head {
          display: flex; align-items: baseline; justify-content: space-between;
          border-top: 2px solid #000; padding-top: 1.4rem; margin-bottom: 2rem;
        }
        .pf-sr-title {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: clamp(1.4rem,2vw,2rem); font-weight: 700; line-height: 1.1;
        }
        .pf-sr-arrows { display: flex; gap: 0.5rem; }
        .pf-sr-arrow {
          width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
          border: 1px solid #d7d7d7; background: none; cursor: pointer; font-size: 1rem;
          color: #1a1a1a; transition: border-color 0.15s, background 0.15s;
        }
        .pf-sr-arrow:hover:not(:disabled) { border-color: #000; background: #000; color: #fff; }
        .pf-sr-arrow:disabled { color: #ccc; border-color: #e8e8e8; cursor: default; }

        .pf-sr-grid {
          display: grid; grid-template-columns: repeat(4, minmax(0,1fr));
          gap: 1.5rem; cursor: grab;
        }
        .pf-sr-grid:active { cursor: grabbing; }

        .pf-sr-card { display: flex; flex-direction: column; }
        .pf-sr-card__img {
          display: block; aspect-ratio: 1/1; overflow: hidden;
          background: #f0ede8;
        }
        .pf-sr-card__img img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.4s ease;
        }
        .pf-sr-card:hover .pf-sr-card__img img { transform: scale(1.04); }
        .pf-sr-card__body { padding-top: 0.9rem; }
        .pf-sr-card__cat {
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; color: #1a1a1a; margin-bottom: 0.4rem;
        }
        .pf-sr-card__name {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: 1.15rem; font-weight: 700; font-style: italic;
          line-height: 1.25; color: #1a1a1a; text-decoration: none;
          display: block; margin-bottom: 0.5rem;
          transition: color 0.15s;
        }
        .pf-sr-card__name:hover { color: #eb0400; }
        .pf-sr-card__meta { font-size: 0.8rem; color: #757575; line-height: 1.5; }
        .pf-sr-card__price {
          display: inline-block; margin-top: 0.6rem;
          font-size: 0.75rem; font-weight: 700;
          color: #1a1a1a;
        }

        .pf-sr-footer {
          display: flex; align-items: center; justify-content: space-between;
          padding-top: 2rem;
        }
        .pf-sr-dots { display: flex; gap: 0.5rem; }
        .pf-sr-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #d7d7d7; border: none; cursor: pointer; padding: 0; transition: background 0.2s;
        }
        .pf-sr-dot.active { background: #000; }
        .pf-sr-more {
          font-size: 11px; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; color: #1a1a1a; text-decoration: none;
          transition: color 0.15s;
        }
        .pf-sr-more:hover { color: #eb0400; }

        @media (max-width: 1024px) {
          .pf-sr-wrap { padding: 0 2rem 3rem; }
          .pf-sr-grid { grid-template-columns: repeat(2, 1fr); gap: 1.2rem; }
        }
        @media (max-width: 640px) {
          .pf-sr-wrap { padding: 0 1.1rem 2.5rem; }
          .pf-sr-grid { grid-template-columns: 1fr 1fr; gap: 1rem; }
          .pf-sr-card__name { font-size: 1rem; }
        }
      `}</style>

      <div className="pf-sr-wrap">
        <div className="pf-sr-head">
          <h2 className="pf-sr-title">Cửa hàng lưu niệm</h2>
          <div className="pf-sr-arrows">
            <button
              type="button"
              className="pf-sr-arrow"
              onClick={() => go(-1)}
              disabled={page === 0}
              aria-label="Trang trước"
            >
              ‹
            </button>
            <button
              type="button"
              className="pf-sr-arrow"
              onClick={() => go(1)}
              disabled={page === totalPages - 1}
              aria-label="Trang sau"
            >
              ›
            </button>
          </div>
        </div>

        <div className="pf-sr-grid" onWheel={onWheel}>
          {slice.map((p) => (
            <article key={p.id} className="pf-sr-card">
              <Link href={`/cua-hang/${p.slug}`} className="pf-sr-card__img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.name} loading="lazy" />
              </Link>
              <div className="pf-sr-card__body">
                <p className="pf-sr-card__cat">{p.category}</p>
                <Link href={`/cua-hang/${p.slug}`} className="pf-sr-card__name">
                  {p.name}
                </Link>
                <p className="pf-sr-card__meta">{p.description?.slice(0, 60)}…</p>
                <span className="pf-sr-card__price">{fmtPrice(p.price)}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="pf-sr-footer">
          <div className="pf-sr-dots">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                className={`pf-sr-dot${i === page ? " active" : ""}`}
                onClick={() => setPage(i)}
                aria-label={`Trang ${i + 1}`}
              />
            ))}
          </div>
          <Link href="/cua-hang" className="pf-sr-more">
            Xem tất cả sản phẩm →
          </Link>
        </div>
      </div>
    </div>
  )
}
