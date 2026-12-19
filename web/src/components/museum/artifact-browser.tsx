"use client"

import type { MuseumVisit } from "@/lib/museum-visit"
import { STAMP_GOAL, recordVisit, useTourPassport } from "@/lib/tour-passport"
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Image as ImageIcon,
  Search,
  Shuffle,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { type ReactNode, useEffect, useRef, useState } from "react"
import { SketchfabStage } from "./sketchfab-stage"
import { ScaleFigure } from "./tour/scale-figure"
import { TourStamp } from "./tour/stamp"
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
  /** True size in centimetres, with a cut-out picture of the object. */
  scale?: { width: number; height: number; image: string }
  /** Leads to a related object in another room. */
  thread?: { text: string; label: string; href: string }
}

type Mode = "photo" | "model" | "archive"

function searchKey(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
}

function ObjectDisplay({
  item,
  localModel,
  mode,
  onMode,
}: {
  item: Artifact
  localModel?: ReactNode
  mode: Mode
  onMode: (mode: Mode) => void
}) {
  const [loading, setLoading] = useState(true)
  const sketchfab = item.sketchfab
  const showSketchfab = sketchfab && (mode === "archive" || (mode === "model" && !localModel))

  return (
    <figure className="sota-object-display">
      <div
        className="sota-object-stage"
        data-local={mode === "model" && localModel ? "" : undefined}
      >
        {mode === "photo" && (
          <Image
            key={item.id}
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="(min-width: 1000px) 55vw, 92vw"
            fetchPriority="high"
            loading="eager"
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
          <button type="button" aria-pressed={mode === "photo"} onClick={() => onMode("photo")}>
            <ImageIcon size={16} aria-hidden="true" /> Ảnh
          </button>
          <button
            type="button"
            aria-pressed={mode === "model"}
            onClick={() => {
              if (mode !== "model") setLoading(true)
              onMode("model")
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
                onMode("archive")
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
  room,
  museum,
  museumHref,
  intro,
  items,
  renderModel,
}: {
  room: MuseumVisit["slug"]
  museum: string
  museumHref: string
  intro?: string
  items: Artifact[]
  renderModel?: (id: string) => ReactNode
}) {
  const [selected, setSelected] = useState(items[0].id)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [period, setPeriod] = useState("")
  const [view, setView] = useState<{ id: string; mode: Mode }>()
  const visit = useTourPassport()[room]
  const seen = items.filter(({ id }) => visit?.seen.includes(id)).length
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
  const localModel = active && renderModel?.(active.id)
  // Someone already exploring in 3D keeps doing so on the next object. Outside embeds always wait for a click.
  const mode: Mode = !view
    ? "photo"
    : view.id === active?.id
      ? view.mode
      : view.mode === "model" && localModel
        ? "model"
        : "photo"
  const opened = mode === "photo" ? undefined : active?.id

  useEffect(() => {
    if (opened) recordVisit(room, opened)
  }, [room, opened])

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

  function surprise() {
    const others = items.filter(({ id }) => id !== active?.id)
    const fresh = others.filter(({ id }) => !visit?.seen.includes(id))
    const pool = fresh.length ? fresh : others
    setQuery("")
    setCategory("")
    setPeriod("")
    select(pool[Math.floor(Math.random() * pool.length)])
  }

  return (
    <div className="gallery-page sota-artifacts" data-museum={room}>
      <header className="sota-artifacts-entry">
        <div className="gallery-wrap sota-artifacts-entry__inner">
          <div className="gallery-enter" data-enter>
            <Link href={museumHref} className="sota-link">
              <ArrowLeft size={17} aria-hidden="true" /> {museum}
            </Link>
            <h1 className="gallery-title">Phòng hiện vật 3D</h1>
            {intro && <p className="sota-artifacts-intro">{intro}</p>}
          </div>
          <div className="sota-artifacts-entry__aside">
            <Link href="/kham-pha#phong-trung-bay-3d" className="sota-artifacts-passport">
              <TourStamp slug={room} name={museum} date={visit?.stamped} />
              <span>
                <strong>
                  Đã mở {seen} / {items.length}
                </strong>
                {visit?.stamped
                  ? "Bạn đã có con dấu của phòng này"
                  : `Mở ${STAMP_GOAL} hiện vật 3D để nhận con dấu`}
              </span>
            </Link>
            <a href="#muc-luc-hien-vat" className="sota-link">
              <ArrowDown size={17} aria-hidden="true" /> Mục lục hiện vật
            </a>
          </div>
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
              <ObjectDisplay
                item={active}
                localModel={localModel}
                mode={mode}
                onMode={(next) => setView({ id: active.id, mode: next })}
              />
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
                {active.scale && <ScaleFigure name={active.name} {...active.scale} />}
                {active.thread && (
                  <div className="sota-object-thread">
                    <p>{active.thread.text}</p>
                    <Link href={active.thread.href} className="sota-link">
                      {active.thread.label} <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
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
                <button type="button" className="sota-artifacts-surprise" onClick={surprise}>
                  <Shuffle size={16} aria-hidden="true" /> Gợi ý bất kỳ
                </button>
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
                        {visit?.seen.includes(item.id) && (
                          <span className="sota-object-index__seen">
                            <Check size={13} aria-hidden="true" /> Đã mở
                          </span>
                        )}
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
