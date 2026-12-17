"use client"

import { VisitHours } from "@/components/site/visit-facts"
import { museumVisits } from "@/lib/museum-visit"
import { ArrowDown, ArrowRight, MoveDown } from "lucide-react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { useRef, useState } from "react"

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
      <section className="sota-entrance" aria-labelledby="home-title">
        <div className="sota-entrance-image">
          <Image
            src="/fossil-hall.webp"
            alt="Khách tham quan bên dưới bộ xương khủng long tại Smithsonian"
            fill
            sizes="100vw"
            preload
          />
        </div>
        <div className="gallery-wrap sota-entrance-inner">
          <div className="sota-entrance-content">
            <p className="sota-entrance-kicker">
              Space of the Art <span /> Smithsonian · Washington, D.C.
            </p>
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
          <div className="sota-entrance-guide">
            {([museumVisits[0], museumVisits[1]] as const).map((museum) => (
              <Link
                key={museum.slug}
                href={museum.detail + "#thong-tin-tham-quan"}
                className="sota-entrance-guide__site"
              >
                <span>{museum.name}</span>
                <span>
                  <VisitHours museum={museum} /> · {museum.entry}
                </span>
              </Link>
            ))}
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
