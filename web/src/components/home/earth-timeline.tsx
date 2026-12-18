"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { type CSSProperties, type FocusEvent, useEffect, useRef, useState, useSyncExternalStore } from "react"
import {
  earthClock,
  earthSeconds,
  formatEarthClock,
  museumAccents,
  museumBySlug,
  type TimelineEra,
  timeline,
  timelineEras,
} from "@/lib/discovery"
import "./discovery.css"

/** oldest first */
const entries = [...timeline].sort((a, b) => b.yearsAgo - a.yearsAgo)
const MIDNIGHT = 86_400

/** Wide, tall screens with a taste for motion get the pinned version: scrolling down moves through time. */
const PIN_QUERY = "(min-width: 960px) and (min-height: 780px) and (prefers-reduced-motion: no-preference)"

function subscribePin(onChange: () => void) {
  const query = window.matchMedia?.(PIN_QUERY)
  query?.addEventListener?.("change", onChange)
  return () => query?.removeEventListener?.("change", onChange)
}
const canPin = () => Boolean(window.matchMedia?.(PIN_QUERY).matches)

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
}

/**
 * Earth's 4.54 billion years as one day, told through objects in the six museums.
 * On large screens the section pins and the page scroll runs the clock; elsewhere the strip
 * scrolls sideways. Buttons and the era list work in both.
 */
export function EarthTimeline() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLOListElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })
  const [era, setEra] = useState<TimelineEra>(entries[0].era)
  const [travel, setTravel] = useState(0)
  const pinned = useSyncExternalStore(subscribePin, canPin, () => false)

  useEffect(() => {
    const list = track.current
    const host = section.current
    if (!list || !host) return
    let frame = 0

    const measure = () => {
      frame = 0
      const max = list.scrollWidth - list.clientWidth
      setTravel(Math.max(0, Math.round(max)))

      if (pinned && max > 0) {
        // the page scroll drives the strip while the section is pinned
        const header = Number.parseFloat(getComputedStyle(host).scrollMarginTop) || 0
        const past = header - host.getBoundingClientRect().top
        list.scrollLeft = Math.min(Math.max(past, 0), max)
      }

      const ratio = max > 0 ? list.scrollLeft / max : 1
      progress.current?.style.setProperty("--progress", String(ratio))
      const start = list.scrollLeft <= 4
      const end = list.scrollLeft >= max - 4
      setEdges((current) => (current.start === start && current.end === end ? current : { start, end }))

      // the era of the first card still mostly in view, and the time between the two cards at the left edge
      const left = list.getBoundingClientRect().left
      const cards = [...list.children] as HTMLElement[]
      const index = cards.findIndex((child) => child.getBoundingClientRect().right - left > child.clientWidth / 2)
      const first = cards[index]
      const seen = first?.dataset.era as TimelineEra | undefined
      if (seen) setEra(seen)
      if (first && clock.current) {
        const next = cards[index + 1]
        const from = Number(first.dataset.seconds)
        const to = Number(next?.dataset.seconds ?? from)
        const inset = Number.parseFloat(getComputedStyle(list).paddingLeft) || 0
        const along = (left + inset - first.getBoundingClientRect().left) / (first.clientWidth || 1)
        const seconds = from + (to - from) * Math.min(Math.max(along, 0), 1)
        clock.current.textContent = formatEarthClock(end ? MIDNIGHT : seconds)
      }
    }
    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    measure()
    list.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    if (pinned) window.addEventListener("scroll", queue, { passive: true })
    return () => {
      list.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
      window.removeEventListener("scroll", queue)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [pinned])

  /** Scroll the strip to `left`; when pinned, that means scrolling the page to the matching point. */
  function go(left: number) {
    const list = track.current
    const host = section.current
    if (!list || !host) return
    if (!pinned) {
      list.scrollTo({ left, behavior: scrollBehavior() })
      return
    }
    const header = Number.parseFloat(getComputedStyle(host).scrollMarginTop) || 0
    const top = host.getBoundingClientRect().top + window.scrollY - header
    const max = list.scrollWidth - list.clientWidth
    window.scrollTo({ top: top + Math.min(Math.max(left, 0), max), behavior: scrollBehavior() })
  }

  function offsetOf(card: HTMLElement) {
    const list = track.current
    if (!list) return 0
    const inset = Number.parseFloat(getComputedStyle(list).paddingLeft) || 0
    return card.offsetLeft - list.offsetLeft - inset
  }

  function step(direction: 1 | -1) {
    const list = track.current
    if (!list) return
    const card = list.firstElementChild as HTMLElement | null
    const distance = (card?.offsetWidth ?? 300) + 24
    go(list.scrollLeft + direction * distance * 2)
  }

  function jump(target: TimelineEra) {
    const card = track.current?.querySelector<HTMLElement>(`[data-era="${target}"]`)
    if (card) go(offsetOf(card))
  }

  // keyboard users tab from card to card; while pinned, the page has to follow them
  function follow(event: FocusEvent<HTMLOListElement>) {
    if (!pinned) return
    const card = (event.target as HTMLElement).closest<HTMLElement>("li")
    if (card) go(offsetOf(card))
  }

  return (
    <section
      ref={section}
      className="sota-timeline"
      aria-labelledby="timeline-title"
      data-pinned={pinned || undefined}
      style={{ "--travel": `${travel}px` } as CSSProperties}
    >
      <div className="sota-timeline__pin">
        <div className="gallery-wrap">
          <header className="sota-timeline__head">
            <div>
              <h2 id="timeline-title">4,54 tỷ năm trong một ngày</h2>
              <p>
                Hãy nén cả lịch sử Trái Đất vào 24 giờ. Khủng long xuất hiện lúc 22:47, còn mọi hiện vật do
                con người làm ra trong sáu bảo tàng đều nằm gọn trong giây cuối cùng trước nửa đêm.
              </p>
            </div>
            <p className="sota-timeline__dial" aria-hidden="true">
              <span>Đồng hồ Trái Đất</span>
              <span ref={clock} className="sota-timeline__digits">
                {formatEarthClock(earthSeconds(entries[0].yearsAgo))}
              </span>
            </p>
          </header>

          <div className="sota-timeline__bar">
            <nav className="sota-timeline__eras" aria-label="Các thời kỳ">
              {timelineEras.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-current={name === era || undefined}
                  onClick={() => jump(name)}
                >
                  {name}
                </button>
              ))}
            </nav>
            <div className="sota-timeline__controls">
              <button
                type="button"
                className="sota-timeline__arrow"
                onClick={() => step(-1)}
                disabled={edges.start}
                aria-label="Lùi về quá khứ"
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="sota-timeline__arrow"
                onClick={() => step(1)}
                disabled={edges.end}
                aria-label="Tiến về hiện tại"
              >
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <ol
          ref={track}
          className="sota-timeline__track"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: lets keyboard users scroll the strip with arrow keys
          tabIndex={0}
          aria-label="Dòng thời gian, cuộn để xem tiếp"
          onFocus={follow}
        >
          {entries.map((entry) => {
            const museum = museumBySlug(entry.museum)
            return (
              <li
                key={entry.id}
                data-era={entry.era}
                data-seconds={earthSeconds(entry.yearsAgo)}
                style={{ "--accent": museumAccents[entry.museum].accent } as CSSProperties}
              >
                <Link href={entry.href} className="sota-timeline__card">
                  <span className="sota-timeline__when">{entry.when}</span>
                  <span className="sota-timeline__clock">
                    Đồng hồ Trái Đất: {earthClock(entry.yearsAgo)}
                  </span>
                  <span className="sota-timeline__photo" data-cutout={entry.cutout || undefined}>
                    <Image
                      src={entry.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 20rem, 72vw"
                    />
                  </span>
                  <span className="sota-timeline__title">{entry.title}</span>
                  <span className="sota-timeline__text">{entry.text}</span>
                  <span className="sota-timeline__museum">{museum.name}</span>
                </Link>
              </li>
            )
          })}
          <li data-era="Thế kỷ 20" data-seconds={MIDNIGHT} className="sota-timeline__today">
            <div>
              <span className="sota-timeline__when">Hôm nay</span>
              <p>Phần còn lại của câu chuyện đang chờ bạn ở National Mall.</p>
              <Link href="/dat-ve" className="gallery-action">
                Lên lịch tham quan <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </li>
        </ol>

        <div className="gallery-wrap">
          <div ref={progress} className="sota-timeline__progress" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
