"use client"

import { type CommentNode, community } from "@/lib/api/community"
import { museumAccents } from "@/lib/discovery"
import {
  ANONYMOUS,
  averageText,
  countEntries,
  excerpt,
  requestCommunityMuseums,
  resetCommunityMuseums,
  timeAgo,
} from "@/lib/guestbook"
import { type MuseumVisit, museumVisits } from "@/lib/museum-visit"
import { useSearchParams } from "next/navigation"
import { type CSSProperties, useEffect, useMemo, useState } from "react"
import { Guestbook } from "./guestbook"
import { StarRow } from "./rating-stars"
import "./community-hub.css"

type Slug = MuseumVisit["slug"]
type Pulse = { average: number | null; ratings: number; threads: number; latest: CommentNode[] }

const LATEST_PER_MUSEUM = 3
const LATEST_SHOWN = 5

function fullName(museum: MuseumVisit) {
  return museum.name.startsWith("Bảo tàng") || museum.name.startsWith("Phòng tranh")
    ? museum.name
    : `Bảo tàng ${museum.name}`
}

function isSlug(value: string | null): value is Slug {
  return museumVisits.some(({ slug }) => slug === value)
}

/** The forum of the site: six visitor books side by side, what was written last, and the book you pick opened below. */
export function CommunityHub() {
  const asked = useSearchParams().get("phong")
  /** The book the visitor asked for, by address or by pressing one. Until then the liveliest one is open. */
  const [picked, setPicked] = useState<Slug | null>(isSlug(asked) ? asked : null)
  const [pulse, setPulse] = useState<{
    status: "loading" | "ready" | "offline"
    rooms: Partial<Record<Slug, Pulse>>
  }>({ status: "loading", rooms: {} })

  /** Counts the times the figures were asked for again, after a rating or a new thread below. */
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

  // Best rated first; books nobody has rated yet keep the order of the museums along the Mall.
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

  function open(slug: Slug, scroll = true) {
    setPicked(slug)
    const url = new URL(window.location.href)
    url.searchParams.set("phong", slug)
    window.history.replaceState(null, "", url)
    if (scroll)
      requestAnimationFrame(() =>
        document
          .getElementById("so-luu-but")
          ?.scrollIntoView?.({ behavior: "smooth", block: "start" })
      )
  }

  const current = museumVisits.find(({ slug }) => slug === room) ?? museumVisits[0]

  return (
    <div className="gallery-page sota-commons">
      <header className="gallery-wrap sota-commons__head">
        <h1 id="community-title">Cộng đồng</h1>
        <div>
          <p>
            Sáu bảo tàng, sáu cuốn sổ lưu bút. Đọc người đi trước kể lại, chấm sao nơi bạn đã tới và
            trả lời nhau.
          </p>
          {pulse.status === "ready" && (totals.ratings > 0 || totals.threads > 0) && (
            <p className="sota-commons__figures">
              {`${totals.ratings.toLocaleString("vi-VN")} lượt chấm sao và ${totals.threads.toLocaleString("vi-VN")} chủ đề trong cả sáu cuốn sổ.`}
            </p>
          )}
        </div>
      </header>

      <div className="gallery-wrap sota-commons__floor">
        <section className="sota-commons__shelves" aria-labelledby="community-books-title">
          <h2 id="community-books-title">Sáu cuốn sổ</h2>
          <fieldset aria-label="Chọn sổ lưu bút của một bảo tàng">
            {shelves.map(({ museum, figures }) => (
              <button
                key={museum.slug}
                type="button"
                className="sota-commons__book"
                aria-pressed={room === museum.slug}
                style={
                  {
                    "--accent": museumAccents[museum.slug].accent,
                    "--accent-soft": museumAccents[museum.slug].soft,
                  } as CSSProperties
                }
                onClick={() => open(museum.slug)}
              >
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
              </button>
            ))}
          </fieldset>
        </section>

        <section
          className="sota-commons__latest"
          aria-labelledby="community-latest-title"
          aria-busy={pulse.status === "loading"}
        >
          <h2 id="community-latest-title">Vừa ghi vào sổ</h2>
          {pulse.status === "loading" ? (
            <ul aria-hidden="true">
              {["first", "second", "third"].map((place) => (
                <li key={place} className="sota-commons__line">
                  <span className="sota-skeleton-bar h-4 w-1/3" />
                  <span className="sota-skeleton-bar mt-3 h-4 w-11/12" />
                  <span className="sota-skeleton-bar mt-2 h-4 w-3/5" />
                </li>
              ))}
            </ul>
          ) : latest.length === 0 ? (
            <p className="sota-commons__quiet">
              {pulse.status === "offline"
                ? "Chưa kết nối được máy chủ nên chưa đọc được sổ. Thử tải lại trang sau giây lát."
                : "Chưa ai viết gì. Mở một cuốn sổ bên cạnh và viết dòng đầu tiên."}
            </p>
          ) : (
            <ul>
              {latest.map(({ museum, entry }) => {
                const answers = countEntries(entry.replies)
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      className="sota-commons__line"
                      style={{ "--accent": museumAccents[museum.slug].accent } as CSSProperties}
                      onClick={() => open(museum.slug)}
                    >
                      <span className="sota-commons__where">{museum.name}</span>
                      <span className="sota-commons__quote">{excerpt(entry.content)}</span>
                      <span className="sota-commons__by">
                        {`${entry.author_display_name?.trim() || ANONYMOUS}, ${timeAgo(entry.created_at)}`}
                        {answers > 0 && `, ${answers} trả lời`}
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
          onChange={() => setTurn((count) => count + 1)}
        />
      </div>
    </div>
  )
}
