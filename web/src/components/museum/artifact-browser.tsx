"use client"

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  Image as ImageIcon,
  Search,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { type ReactNode, useEffect, useRef, useState } from "react"
import { SketchfabStage } from "./sketchfab-stage"
import "./artifact-browser.css"

export type Artifact = {
  id: string
  name: string
  category: string
  period: string
  subtitle: string
  description: string
  search?: string
  image: string
  imageAlt: string
  imageCaption?: string
  facts: { label: string; value: string }[]
  note?: { label: string; value: string }
  sketchfab?: string
  source?: { href: string; label: string }
}

function searchKey(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
}

function ObjectDisplay({ item, localModel }: { item: Artifact; localModel?: ReactNode }) {
  const [mode, setMode] = useState<"photo" | "model" | "archive">("photo")
  const [loading, setLoading] = useState(true)
  const sketchfab = item.sketchfab
  const showSketchfab = sketchfab && (mode === "archive" || (mode === "model" && !localModel))

  return (
    <figure className="sota-object-display">
      <div className="sota-object-stage">
        {mode === "photo" && (
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="(min-width: 1000px) 55vw, 92vw"
            fetchPriority="high"
          />
        )}
        {mode === "model" && localModel}
        {showSketchfab && (
          <SketchfabStage
            uid={sketchfab}
            theme="dusk"
            loading={loading}
            onReady={() => setLoading(false)}
          />
        )}
      </div>
      <figcaption className="sota-object-caption">
        <div className="sota-object-modes" role="group" aria-label="Chế độ xem">
          <button type="button" aria-pressed={mode === "photo"} onClick={() => setMode("photo")}>
            <ImageIcon size={16} aria-hidden="true" /> Ảnh
          </button>
          <button
            type="button"
            aria-pressed={mode === "model"}
            onClick={() => {
              if (mode !== "model") setLoading(true)
              setMode("model")
            }}
          >
            <Box size={16} aria-hidden="true" /> Mở mô hình 3D
          </button>
          {localModel && sketchfab && (
            <button
              type="button"
              aria-pressed={mode === "archive"}
              onClick={() => {
                if (mode !== "archive") setLoading(true)
                setMode("archive")
              }}
            >
              Bản lưu trữ
            </button>
          )}
        </div>
        <p aria-live="polite">
          {mode === "photo"
            ? item.imageCaption
            : "Kéo để xoay hoặc dùng bộ điều khiển của mô hình."}
          {showSketchfab && (
            <>
              {" "}
              <a
                href={`https://sketchfab.com/models/${sketchfab}`}
                target="_blank"
                rel="noreferrer"
              >
                Mở trên Sketchfab <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </>
          )}
        </p>
      </figcaption>
    </figure>
  )
}

export function ArtifactBrowser({
  museum,
  museumHref,
  items,
  renderModel,
}: {
  museum: string
  museumHref: string
  items: Artifact[]
  renderModel?: (id: string) => ReactNode
}) {
  const [selected, setSelected] = useState(items[0].id)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [period, setPeriod] = useState("")
  const filters = useRef<HTMLDivElement>(null)
  const categories = Array.from(new Set(items.map((item) => item.category)))
  const periods = Array.from(new Set(items.map((item) => item.period)))
  const keyword = searchKey(query.trim())
  const results = items.filter(
    (item) =>
      (!category || item.category === category) &&
      (!period || item.period === period) &&
      searchKey([item.name, item.subtitle, item.search].join(" ")).includes(keyword)
  )
  const active = results.find((item) => item.id === selected) ?? results[0]
  const index = results.findIndex((item) => item.id === active?.id)

  useEffect(() => {
    function fromHash() {
      const exhibit = items.find(({ id }) => "#" + id === window.location.hash)
      if (!exhibit) return
      setSelected(exhibit.id)
      setQuery("")
      setCategory("")
      setPeriod("")
    }
    queueMicrotask(fromHash)
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  }, [items])

  function select(item: Artifact) {
    setSelected(item.id)
    history.replaceState(history.state, "", "#" + item.id)
  }

  return (
    <div className="gallery-page sota-artifacts">
      <header className="sota-artifacts-entry">
        <div className="gallery-wrap sota-artifacts-entry__inner">
          <div className="gallery-enter" data-enter>
            <Link href={museumHref} className="sota-link">
              <ArrowLeft size={17} aria-hidden="true" /> {museum}
            </Link>
            <h1 className="gallery-title">Phòng hiện vật 3D</h1>
          </div>
          <a href="#muc-luc-hien-vat" className="sota-link">
            <ArrowDown size={17} aria-hidden="true" /> Mục lục hiện vật
          </a>
        </div>
      </header>
      <div className="gallery-wrap sota-artifacts-body">
        {items.map(({ id }) => (
          <span key={id} id={id} className="sota-artifacts-anchor" aria-hidden="true" />
        ))}
        <div
          ref={filters}
          role="search"
          className="sota-artifacts-filters"
          aria-label="Tìm và lọc hiện vật"
        >
          <label className="sota-artifacts-search">
            <span>Tìm hiện vật</span>
            <div>
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nhập tên hoặc từ khóa"
              />
            </div>
          </label>
          <div>
            <label htmlFor="artifact-category">Phân loại</label>
            <select
              id="artifact-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Tất cả phân loại</option>
              {categories.map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="artifact-period">Giai đoạn</label>
            <select
              id="artifact-period"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="">Tất cả giai đoạn</option>
              {periods.map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </div>
        </div>
        {active ? (
          <>
            <section className="sota-object" aria-label="Hiện vật đang xem">
              <header className="sota-object-heading">
                <p className="sota-meta">
                  {active.category} · {active.subtitle}
                </p>
                <h2>{active.name}</h2>
              </header>
              <ObjectDisplay key={active.id} item={active} localModel={renderModel?.(active.id)} />
              <article className="sota-object-plaque" key={"plaque-" + active.id}>
                <p className="sota-object-description">{active.description}</p>
                <dl>
                  {active.facts.map(({ label, value }) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                {active.note && (
                  <details>
                    <summary>{active.note.label}</summary>
                    <p>{active.note.value}</p>
                  </details>
                )}
                {active.source && (
                  <a className="sota-link" href={active.source.href}>
                    {active.source.label} <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                )}
              </article>
            </section>
            <div className="sota-artifacts-pagination">
              <p role="status">
                {index + 1} / {results.length} hiện vật
              </p>
              <div>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => select(results[index - 1])}
                  aria-label="Hiện vật trước"
                >
                  <ArrowLeft size={19} />
                </button>
                <button
                  type="button"
                  disabled={index === results.length - 1}
                  onClick={() => select(results[index + 1])}
                  aria-label="Hiện vật tiếp theo"
                >
                  <ArrowRight size={19} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="sota-artifacts-empty" role="status">
            <h2>Không tìm thấy hiện vật</h2>
            <button
              type="button"
              className="gallery-action gallery-action-muted"
              onClick={() => {
                setQuery("")
                setCategory("")
                setPeriod("")
              }}
            >
              Xóa bộ lọc
            </button>
          </div>
        )}
        <section
          id="muc-luc-hien-vat"
          className="sota-object-index"
          aria-labelledby="object-index-title"
        >
          <header className="sota-object-index__head">
            <div>
              <p className="sota-object-index__eyebrow">Toàn bộ bộ sưu tập</p>
              <h2 id="object-index-title">Mục lục hiện vật</h2>
              <p className="sota-object-index__hint">
                Chọn một thẻ bên dưới để xem ảnh, mô hình 3D và thông tin chi tiết của hiện vật ở
                phía trên.
              </p>
            </div>
            <p className="sota-object-index__count">
              <strong>{results.length}</strong> / {items.length} hiện vật
            </p>
          </header>
          {categories.length > 1 && (
            <div
              className="sota-object-index__chips"
              role="group"
              aria-label="Lọc mục lục theo phân loại"
            >
              <button type="button" aria-pressed={!category} onClick={() => setCategory("")}>
                Tất cả <span>{items.length}</span>
              </button>
              {categories.map((label) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={category === label}
                  onClick={() => setCategory(label)}
                >
                  {label} <span>{items.filter((item) => item.category === label).length}</span>
                </button>
              ))}
            </div>
          )}
          {results.length > 0 && (
            <ul className="sota-object-index__list">
              {results.map((item, position) => {
                const current = item.id === active?.id
                return (
                  <li key={item.id}>
                    <a
                      href={"#" + item.id}
                      aria-current={current ? "true" : undefined}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                        event.preventDefault()
                        select(item)
                        filters.current?.scrollIntoView?.({ block: "start" })
                        filters.current?.querySelector("input")?.focus({ preventScroll: true })
                      }}
                    >
                      <span className="sota-object-index__thumb">
                        <Image
                          src={item.image}
                          alt=""
                          fill
                          sizes="(min-width: 1000px) 14rem, (min-width: 640px) 30vw, 6rem"
                          loading="lazy"
                        />
                        <span className="sota-object-index__num" aria-hidden="true">
                          {String(position + 1).padStart(2, "0")}
                        </span>
                      </span>
                      <span className="sota-object-index__body">
                        <span className="sota-object-index__cat">{item.category}</span>
                        <strong>{item.name}</strong>
                        <em>{item.subtitle}</em>
                        <span className="sota-object-index__cta">
                          {current ? (
                            "Đang xem"
                          ) : (
                            <>
                              Xem hiện vật <ArrowUpRight size={14} aria-hidden="true" />
                            </>
                          )}
                        </span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
