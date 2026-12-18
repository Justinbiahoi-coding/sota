"use client"

import { useVisitClock } from "@/components/site/use-visit-clock"
import { getOpenState, getWashingtonTime, museumAccents } from "@/lib/discovery"
import { museumPhotographs, museumVisits } from "@/lib/museum-visit"
import { ArrowDown, ArrowRight, ArrowUpRight, MoveDown, Pause, Play } from "lucide-react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import "./home-hero.css"

const SLIDE_MS = 7000

/** Short names for the six tabs under the hero. */
const shortNames: Record<(typeof museumVisits)[number]["slug"], string> = {
  "lich-su-tu-nhien": "Tự nhiên",
  "hang-khong-vu-tru": "Hàng không & Vũ trụ",
  "lich-su-hoa-ky": "Lịch sử Hoa Kỳ",
  "phong-tranh-chan-dung": "Chân dung",
  hirshhorn: "Hirshhorn",
  "nghe-thuat-chau-a": "Nghệ thuật châu Á",
}

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia?.("(prefers-reduced-motion: reduce)")
  query?.addEventListener?.("change", onChange)
  return () => query?.removeEventListener?.("change", onChange)
}
const prefersReducedMotion = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)

const slides = museumVisits.map((museum) =>
  museum.slug === "lich-su-tu-nhien"
    ? {
        museum,
        src: "/fossil-hall.webp",
        alt: "Khách tham quan bên dưới bộ xương khủng long tại Smithsonian",
      }
    : { museum, ...museumPhotographs[museum.slug] }
)

const Walkthrough = dynamic(
  () =>
    import("@/components/home/intro/gallery-walkthrough-hero").then(
      ({ GalleryWalkthroughHero }) => GalleryWalkthroughHero
    ),
  {
    ssr: false,
    loading: () => (
      <div className="sota-entrance-loading" role="status">
        Đang mở cửa phòng tranh…
      </div>
    ),
  }
)

export function MuseumEntrance() {
  const [mode, setMode] = useState<"closed" | "motion" | "still">("closed")
  const stage = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState(0)
  // the slide underneath while the next one opens out of the light
  const [previous, setPrevious] = useState<number | null>(null)
  const light = useRef<number>(0)
  // slides only load their photograph once they are shown or next in line
  const [mounted, setMounted] = useState(() => new Set([0]))
  const [paused, setPaused] = useState(false)
  const [holding, setHolding] = useState(false)
  const still = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false)
  const now = useVisitClock()
  const running = !paused && !holding && !still

  const advance = useEffectEvent(() => show((active + 1) % slides.length))
  // biome-ignore lint/correctness/useExhaustiveDependencies: advance is an effect event; the timer restarts on every slide change
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(advance, SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [active, running])

  function show(index: number) {
    if (index === active) return
    setPrevious(active)
    setActive(index)
    setMounted((current) => new Set(current).add(index).add((index + 1) % slides.length))
  }

  const current = slides[active]
  const clock = now ? getWashingtonTime(now) : null
  const openCount = now
    ? museumVisits.filter((museum) => getOpenState(museum, now).state === "open").length
    : null

  // a torch for the museum at night: the light follows the pointer on devices that have one
  function aim(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || still) return
    const section = event.currentTarget
    const { clientX, clientY } = event
    cancelAnimationFrame(light.current)
    light.current = requestAnimationFrame(() => {
      const box = section.getBoundingClientRect()
      section.style.setProperty("--mx", `${(((clientX - box.left) / box.width) * 100).toFixed(1)}%`)
      section.style.setProperty("--my", `${(((clientY - box.top) / box.height) * 100).toFixed(1)}%`)
    })
  }
  function rest(section: HTMLElement) {
    cancelAnimationFrame(light.current)
    section.style.removeProperty("--mx")
    section.style.removeProperty("--my")
  }

  function enter() {
    setMode(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "motion")
    requestAnimationFrame(() => {
      stage.current?.scrollIntoView?.({ block: "start" })
      stage.current?.focus({ preventScroll: true })
    })
  }

  function exit() {
    setMode("closed")
    trigger.current?.focus()
  }

  return (
    <>
      <section
        className="sota-entrance"
        aria-labelledby="home-title"
        aria-roledescription="carousel"
        data-running={running || undefined}
        style={
          {
            "--slide-accent": museumAccents[current.museum.slug].accent,
            "--slide-ms": `${SLIDE_MS}ms`,
          } as CSSProperties
        }
        onPointerEnter={() => setHolding(true)}
        onPointerMove={aim}
        onPointerLeave={(event) => {
          setHolding(false)
          rest(event.currentTarget)
        }}
        onFocus={() => setHolding(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHolding(false)
        }}
      >
        <div className="sota-entrance-image">
          {slides.map((slide, index) =>
            mounted.has(index) ? (
              <div
                key={slide.museum.slug}
                className="sota-hero-slide"
                data-active={index === active || undefined}
                data-previous={index === previous || undefined}
                aria-hidden={index !== active}
              >
                <Image
                  src={slide.src}
                  alt={index === active ? slide.alt : ""}
                  fill
                  sizes="100vw"
                  preload={index === 0}
                />
              </div>
            ) : null
          )}
          <div className="sota-hero-light" aria-hidden="true" />
        </div>
        <div className="gallery-wrap sota-entrance-inner">
          <div className="sota-entrance-content">
            <h1 id="home-title" data-enter>
              <span>Khám phá</span> <em>Smithsonian</em>
            </h1>
            <p>Sáu bảo tàng, từ những hóa thạch đầu tiên đến hành trình lên Mặt Trăng.</p>
            <div className="sota-entrance-actions">
              <button
                type="button"
                ref={trigger}
                className="sota-entrance-action"
                onClick={enter}
                aria-expanded={mode !== "closed"}
                aria-controls="phong-tranh"
              >
                Bước vào phòng tranh <MoveDown size={18} aria-hidden="true" />
              </button>
              <Link href="/dat-ve" className="sota-entrance-link">
                Đặt vé tham quan <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="sota-hero-board">
            <div className="sota-hero-board__top">
              <Link
                href={current.museum.detail}
                className="sota-hero-now"
                aria-live={running ? "off" : "polite"}
              >
                <span className="sota-hero-now__count">
                  {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                </span>
                <span className="sota-hero-now__text" key={current.museum.slug}>
                  <span className="sota-hero-now__name">{current.museum.name}</span>
                  <span className="sota-hero-now__subject">{current.museum.subject}</span>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <p className="sota-hero-board__now">
                {openCount === null || clock === null ? (
                  "Giờ mở cửa theo giờ Washington, D.C."
                ) : (
                  <>
                    <strong>
                      {openCount} / {museumVisits.length}
                    </strong>{" "}
                    bảo tàng đang mở · {clock} ở Washington
                  </>
                )}
              </p>
            </div>
            <div className="sota-hero-tabs">
              {slides.map(({ museum }, index) => {
                const open = now ? getOpenState(museum, now) : null
                const state =
                  open === null
                    ? museum.hours
                    : open.state === "open"
                      ? `Mở đến ${open.closes}`
                      : open.state === "later"
                        ? `Mở lúc ${open.opens}`
                        : "Đã đóng cửa"
                return (
                  <button
                    key={museum.slug}
                    type="button"
                    className="sota-hero-tab"
                    aria-current={index === active || undefined}
                    aria-label={`${museum.name}, ${state.toLowerCase()}`}
                    style={{ "--tab-accent": museumAccents[museum.slug].accent } as CSSProperties}
                    onClick={() => show(index)}
                  >
                    <span className="sota-hero-tab__bar" aria-hidden="true" />
                    <span className="sota-hero-tab__name">{shortNames[museum.slug]}</span>
                    <span className="sota-hero-tab__state" data-state={open?.state}>
                      {state}
                    </span>
                  </button>
                )
              })}
              <button
                type="button"
                className="sota-hero-pause"
                onClick={() => setPaused((value) => !value)}
                aria-pressed={paused}
                aria-label={paused ? "Tiếp tục tự chuyển ảnh" : "Tạm dừng tự chuyển ảnh"}
                hidden={still}
              >
                {paused ? (
                  <Play size={16} aria-hidden="true" />
                ) : (
                  <Pause size={16} aria-hidden="true" />
                )}
              </button>
            </div>
            <Link href="#danh-ba" className="sota-entrance-link">
              Danh sách bảo tàng <ArrowDown size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <section
        ref={stage}
        tabIndex={-1}
        id="phong-tranh"
        className="sota-entrance-stage"
        aria-label="Phòng tranh trực tuyến"
        hidden={mode === "closed"}
      >
        {mode === "motion" && <Walkthrough onExit={exit} />}
        {mode === "still" && (
          <div className="sota-entrance-still">
            <Image src="/gallery/EndOfGallery.webp" alt="" fill sizes="100vw" />
            <div>
              <h2>Phòng tranh Smithsonian</h2>
              <Link href="#danh-ba" className="sota-entrance-link">
                Xem danh sách bảo tàng
              </Link>
              <button type="button" className="sota-entrance-link" onClick={exit}>
                Rời phòng triển lãm
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  )
}
