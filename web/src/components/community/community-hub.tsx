"use client"

import { type CommentNode, community } from "@/lib/api/community"
import { avatarPalette } from "@/lib/community-social"
import { museumAccents } from "@/lib/discovery"
import {
  ANONYMOUS,
  averageText,
  countEntries,
  excerpt,
  initials,
  requestCommunityMuseums,
  resetCommunityMuseums,
  timeAgo,
} from "@/lib/guestbook"
import { type MuseumVisit, museumPhotographs, museumVisits } from "@/lib/museum-visit"
import { ArrowDown, ArrowUpRight, RefreshCw } from "lucide-react"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { type CSSProperties, useEffect, useMemo, useState } from "react"
import { Guestbook } from "./guestbook"
import { StarRow } from "./rating-stars"
import "./community-hub.css"

type Slug = MuseumVisit["slug"]
type Pulse = { average: number | null; ratings: number; threads: number; latest: CommentNode[] }

const LATEST_PER_MUSEUM = 3
const LATEST_SHOWN = 6

function fullName(museum: MuseumVisit) {
  return museum.name.startsWith("Bảo tàng") || museum.name.startsWith("Phòng tranh")
    ? museum.name
    : `Bảo tàng ${museum.name}`
}

function isSlug(value: string | null): value is Slug {
  return museumVisits.some(({ slug }) => slug === value)
}

/**
 * The community hub: an editorial hero tied to the active museum's photography,
 * six visual museum spaces to switch between, a live cross-museum activity grid,
 * and the selected museum's full social guestbook below.
 */
export function CommunityHub() {
  const asked = useSearchParams().get("phong")
  const [picked, setPicked] = useState<Slug | null>(isSlug(asked) ? asked : null)
  const [pulse, setPulse] = useState<{
    status: "loading" | "ready" | "offline"
    rooms: Partial<Record<Slug, Pulse>>
  }>({ status: "loading", rooms: {} })
  const [turn, setTurn] = useState(0)

  useEffect(() => {
    let active = true

    async function listen() {
      try {
        resetCommunityMuseums()
        const museums = await requestCommunityMuseums()
        const pages = await Promise.all(
          museums.map(({ id }) =>
            community.comments(id, { limit: LATEST_PER_MUSEUM, sort: "newest" }).catch(() => null)
          )
        )
        if (!active) return
        const rooms: Partial<Record<Slug, Pulse>> = {}
        museums.forEach(({ slug, rating }, index) => {
          if (!isSlug(slug)) return
          rooms[slug] = {
            average: rating.average_rating,
            ratings: rating.rating_count,
            threads: pages[index]?.pagination.total ?? 0,
            latest: pages[index]?.data ?? [],
          }
        })
        setPulse({ status: "ready", rooms })
      } catch {
        if (active)
          setPulse((known) => (known.status === "ready" ? known : { status: "offline", rooms: {} }))
      }
    }

    void listen()
    return () => {
      active = false
    }
  }, [turn])

  const shelves = useMemo(
    () =>
      museumVisits
        .map((museum, place) => ({ museum, place, figures: pulse.rooms[museum.slug] }))
        .sort(
          (a, b) =>
            (b.figures?.average ?? -1) - (a.figures?.average ?? -1) ||
            (b.figures?.ratings ?? 0) - (a.figures?.ratings ?? 0) ||
            a.place - b.place
        ),
    [pulse.rooms]
  )

  const latest = useMemo(
    () =>
      museumVisits
        .flatMap((museum) =>
          (pulse.rooms[museum.slug]?.latest ?? [])
            .filter(({ status }) => status === "visible")
            .map((entry) => ({ museum, entry }))
        )
        .sort((a, b) => b.entry.created_at.localeCompare(a.entry.created_at))
        .slice(0, LATEST_SHOWN),
    [pulse.rooms]
  )

  const totals = useMemo(
    () =>
      Object.values(pulse.rooms).reduce(
        (sum, figures) => ({
          ratings: sum.ratings + figures.ratings,
          threads: sum.threads + figures.threads,
        }),
        { ratings: 0, threads: 0 }
      ),
    [pulse.rooms]
  )

  const room = picked ?? latest[0]?.museum.slug ?? shelves[0].museum.slug
  const current = museumVisits.find(({ slug }) => slug === room) ?? museumVisits[0]
  const heroPhoto = museumPhotographs[current.slug]

  function open(slug: Slug, scroll = true) {
    setPicked(slug)
    const url = new URL(window.location.href)
    url.searchParams.set("phong", slug)
    window.history.replaceState(null, "", url)
    if (scroll) {
      requestAnimationFrame(() =>
        document
          .getElementById("khong-gian-thao-luan")
          ?.scrollIntoView?.({ behavior: "smooth", block: "start" })
      )
    }
  }

  function scrollToSpace() {
    document
      .getElementById("khong-gian-thao-luan")
      ?.scrollIntoView?.({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="gallery-page sota-commons">
      <header className="sota-commons__hero">
        <div className="sota-commons__hero-bg" aria-hidden="true">
          <Image src={heroPhoto.src} alt="" fill sizes="100vw" priority />
        </div>
        <div className="gallery-wrap sota-commons__hero-inner">
          <div className="sota-commons__hero-copy">
            <p className="sota-commons__eyebrow">SMITHSONIAN · SÁU KHÔNG GIAN TRAO ĐỔI</p>
            <h1 id="community-title">Cộng đồng</h1>
            <p className="sota-commons__lead">
              Đọc ghi chép từ những người đi trước, chấm sao từng bảo tàng và trao đổi về những hiện
              vật khiến bạn đứng lại lâu nhất.
            </p>
            {pulse.status === "ready" && (totals.ratings > 0 || totals.threads > 0) && (
              <p className="sota-commons__figures">
                {`${totals.ratings.toLocaleString("vi-VN")} lượt chấm sao và ${totals.threads.toLocaleString("vi-VN")} chủ đề trong cả sáu cuốn sổ.`}
              </p>
            )}
            <div className="sota-commons__hero-actions">
              <button type="button" className="sota-commons__cta" onClick={scrollToSpace}>
                Viết cảm nhận <ArrowDown size={16} aria-hidden="true" />
              </button>
              <a href="#community-books-title" className="sota-commons__hero-link">
                Chọn bảo tàng
              </a>
            </div>
          </div>

          <dl className="sota-commons__stats" aria-label="Tổng quan cộng đồng">
            <div>
              <dt>Không gian</dt>
              <dd>{museumVisits.length}</dd>
            </div>
            <div>
              <dt>Lượt chấm</dt>
              <dd>{pulse.status === "ready" ? totals.ratings.toLocaleString("vi-VN") : "—"}</dd>
            </div>
            <div>
              <dt>Chủ đề</dt>
              <dd>{pulse.status === "ready" ? totals.threads.toLocaleString("vi-VN") : "—"}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="gallery-wrap sota-commons__sections">
        <section className="sota-commons__shelves" aria-labelledby="community-books-title">
          <div className="sota-commons__section-head">
            <h2 id="community-books-title">Sáu không gian bảo tàng</h2>
            <p>Chọn một bảo tàng để mở bảng điểm, hiện vật nổi bật và dòng thảo luận bên dưới.</p>
          </div>
          <fieldset aria-label="Chọn sổ lưu bút của một bảo tàng">
            {shelves.map(({ museum, figures }) => {
              const photo = museumPhotographs[museum.slug]
              const active = room === museum.slug
              return (
                <button
                  key={museum.slug}
                  type="button"
                  className="sota-commons__book"
                  aria-pressed={active}
                  style={
                    {
                      "--accent": museumAccents[museum.slug].accent,
                      "--accent-soft": museumAccents[museum.slug].soft,
                    } as CSSProperties
                  }
                  onClick={() => open(museum.slug)}
                >
                  <span className="sota-commons__book-media">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 600px) 46vw, 92vw"
                    />
                    <span className="sota-commons__book-badge">
                      {active
                        ? "Đang mở"
                        : "timedEntry" in museum && museum.timedEntry
                          ? "Vé theo giờ"
                          : "Tự do"}
                    </span>
                  </span>
                  <span className="sota-commons__book-body">
                    <strong>{museum.name}</strong>
                    <span className="sota-commons__score">
                      {figures?.ratings ? (
                        <>
                          <b>{averageText(figures.average)}</b>
                          <StarRow value={figures.average} />
                        </>
                      ) : (
                        <i>{pulse.status === "loading" ? "Đang mở sổ…" : "Chưa có ai chấm"}</i>
                      )}
                    </span>
                    <span className="sota-commons__tally">
                      {figures
                        ? `${figures.ratings.toLocaleString("vi-VN")} lượt chấm, ${figures.threads.toLocaleString("vi-VN")} chủ đề`
                        : museum.subject}
                    </span>
                  </span>
                </button>
              )
            })}
          </fieldset>
        </section>

        <section
          className="sota-commons__latest"
          aria-labelledby="community-latest-title"
          aria-busy={pulse.status === "loading"}
        >
          <div className="sota-commons__section-head">
            <h2 id="community-latest-title">Vừa ghi vào sổ</h2>
            <p>Những chia sẻ mới nhất từ khách tham quan trên cả sáu bảo tàng.</p>
          </div>

          {pulse.status === "loading" ? (
            <ul className="sota-commons__pulse-grid" aria-hidden="true">
              {["first", "second", "third"].map((place) => (
                <li key={place} className="sota-commons__line sota-commons__line--skeleton">
                  <span className="sota-skeleton-bar h-4 w-1/2" />
                  <span className="sota-skeleton-bar mt-3 h-4 w-11/12" />
                  <span className="sota-skeleton-bar mt-2 h-4 w-2/3" />
                </li>
              ))}
            </ul>
          ) : latest.length === 0 ? (
            <div className="sota-commons__quiet-card">
              <p className="sota-commons__quiet">
                {pulse.status === "offline"
                  ? "Chưa kết nối được máy chủ nên chưa đọc được sổ. Thử tải lại trang sau giây lát."
                  : "Chưa ai viết gì. Mở một cuốn sổ bên cạnh và viết dòng đầu tiên."}
              </p>
              {pulse.status === "offline" && (
                <button
                  type="button"
                  className="gallery-action gallery-action-muted"
                  onClick={() => {
                    setPulse({ status: "loading", rooms: {} })
                    setTurn((count) => count + 1)
                  }}
                >
                  <RefreshCw size={15} aria-hidden="true" /> Thử kết nối lại
                </button>
              )}
            </div>
          ) : (
            <ul className="sota-commons__pulse-grid">
              {latest.map(({ museum, entry }) => {
                const answers = countEntries(entry.replies)
                const author = entry.author_display_name?.trim() || ANONYMOUS
                const palette = avatarPalette(author)
                const museumPhoto = museumPhotographs[museum.slug]
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      className="sota-commons__line"
                      style={{ "--accent": museumAccents[museum.slug].accent } as CSSProperties}
                      onClick={() => open(museum.slug)}
                    >
                      <span className="sota-commons__line-head">
                        <span className="sota-commons__line-thumb" aria-hidden="true">
                          <Image src={museumPhoto.src} alt="" fill sizes="44px" />
                        </span>
                        <span className="sota-commons__where">{museum.name}</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </span>
                      <span className="sota-commons__quote">{excerpt(entry.content, 160)}</span>
                      <span className="sota-commons__line-foot">
                        <span
                          className="sota-commons__mini-avatar"
                          aria-hidden="true"
                          style={
                            {
                              "--av-bg": palette.bg,
                              "--av-fg": palette.fg,
                              "--av-border": palette.border,
                            } as CSSProperties
                          }
                        >
                          {initials(entry.author_display_name)}
                        </span>
                        <span className="sota-commons__by">
                          {`${author}, ${timeAgo(entry.created_at)}`}
                          {answers > 0 && `, ${answers} trả lời`}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <div
        id="khong-gian-thao-luan"
        className="sota-commons__workspace"
        style={
          {
            "--accent": museumAccents[current.slug].accent,
            "--accent-soft": museumAccents[current.slug].soft,
          } as CSSProperties
        }
      >
        <Guestbook
          key={current.slug}
          museumSlug={current.slug}
          museumName={fullName(current)}
          title={current.name}
          returnTo={`/cong-dong?phong=${current.slug}#so-luu-but`}
          showMuseumLinks
          onChange={() => setTurn((count) => count + 1)}
        />
      </div>
    </div>
  )
}
