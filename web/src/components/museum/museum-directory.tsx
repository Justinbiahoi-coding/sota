"use client"

import { useVisitClock } from "@/components/site/use-visit-clock"
import { getOpenState, museumAccents } from "@/lib/discovery"
import { type MuseumVisit, museumPhotographs, museumVisits } from "@/lib/museum-visit"
import { ArrowRight, ArrowUpRight, Clock3, MapPin } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useState,
} from "react"

function openLabel(museum: MuseumVisit, now: Date | undefined) {
  if (!now) return null
  const open = getOpenState(museum, now)
  if (open.state === "open") return { state: open.state, text: `Đang mở, đến ${open.closes}` }
  if (open.state === "later") return { state: open.state, text: `Hôm nay mở lúc ${open.opens}` }
  return { state: open.state, text: "Đã đóng cửa" }
}

/** The photograph leans a little towards the pointer while you read down the list. */
function lean(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty(
    "--lean-x",
    ((event.clientX - box.left) / box.width - 0.5).toFixed(3)
  )
  event.currentTarget.style.setProperty(
    "--lean-y",
    ((event.clientY - box.top) / box.height - 0.5).toFixed(3)
  )
}

export function MuseumDirectory({ standalone = false }: { standalone?: boolean }) {
  const [selected, setSelected] = useState<MuseumVisit>(museumVisits[0])
  const [behind, setBehind] = useState<MuseumVisit | null>(null)
  const photo = museumPhotographs[selected.slug]
  const now = useVisitClock()
  const selectedOpen = openLabel(selected, now)

  function choose(museum: MuseumVisit) {
    if (museum.slug === selected.slug) return
    setBehind(selected)
    setSelected(museum)
  }
  const Heading = standalone ? "h1" : "h2"

  useEffect(() => {
    function selectHash() {
      const match = museumVisits.find(({ slug }) => "#" + slug === window.location.hash)
      if (match) {
        setSelected(match)
        setBehind(null)
      }
    }
    const task = () => queueMicrotask(selectHash)
    task()
    window.addEventListener("hashchange", task)
    return () => window.removeEventListener("hashchange", task)
  }, [])

  return (
    <section
      className="sota-museum-index"
      id="danh-ba"
      aria-labelledby={standalone ? "explore-title" : "directory-title"}
    >
      <div className="gallery-wrap sota-museum-index__inner">
        <header className="sota-museum-index__head gallery-enter" data-enter>
          <div>
            <Heading id={standalone ? "explore-title" : "directory-title"}>
              Danh sách <em>bảo tàng</em>
            </Heading>
          </div>
          <a href="https://www.si.edu/visit/museums" className="sota-museum-index__map">
            <MapPin size={17} aria-hidden="true" />
            Bản đồ Smithsonian
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </header>

        <div
          className="sota-museum-index__layout"
          onPointerMove={lean}
          style={
            {
              "--accent": museumAccents[selected.slug].accent,
              "--accent-soft": museumAccents[selected.slug].soft,
            } as CSSProperties
          }
        >
          <figure className="sota-museum-index__feature">
            <div className="sota-museum-index__stack">
              {behind && (
                <div
                  className="sota-museum-index__frame sota-museum-index__frame--behind"
                  key={`behind-${behind.slug}`}
                  aria-hidden="true"
                >
                  <Image
                    src={museumPhotographs[behind.slug].src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 46vw, (min-width: 768px) 39vw, 1px"
                  />
                </div>
              )}
              <div
                className="sota-museum-index__frame"
                key={photo.src}
                data-wipe={behind ? true : undefined}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 46vw, (min-width: 768px) 39vw, 1px"
                  preload={standalone && selected === museumVisits[0]}
                />
              </div>
            </div>
            <figcaption className="sota-museum-index__caption">
              <p>{selected.nameEn}</p>
              {selectedOpen && (
                <p className="sota-museum-index__status" data-state={selectedOpen.state}>
                  {selectedOpen.text}
                </p>
              )}
              <dl>
                <div>
                  <dt>
                    <Clock3 size={17} aria-hidden="true" /> Giờ địa phương
                  </dt>
                  <dd>
                    {selected.hours} · {selected.entry}
                  </dd>
                </div>
                <div>
                  <dt>
                    <MapPin size={17} aria-hidden="true" /> Lối vào
                  </dt>
                  <dd>{selected.entrance}</dd>
                </div>
              </dl>
            </figcaption>
          </figure>
          <ol className="sota-museum-index__list">
            {museumVisits.map((museum) => {
              const preview = museumPhotographs[museum.slug]
              const current = selected.slug === museum.slug
              const href = museum.detail
              const open = openLabel(museum, now)
              return (
                <li key={museum.slug}>
                  <article
                    id={museum.slug}
                    data-preview={current}
                    style={
                      {
                        "--row-accent": museumAccents[museum.slug].accent,
                        "--row-soft": museumAccents[museum.slug].soft,
                      } as CSSProperties
                    }
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") choose(museum)
                    }}
                    onFocus={() => choose(museum)}
                  >
                    <Link
                      href={href}
                      className="sota-museum-index__row"
                      aria-label={museum.name + " · Xem bảo tàng"}
                    >
                      <div className="sota-museum-index__thumb">
                        <Image src={preview.src} alt="" fill sizes="80px" />
                      </div>
                      <div>
                        <h3>{museum.name}</h3>
                        <p>{museum.subject}</p>
                        {open && (
                          <p className="sota-museum-index__row-status" data-state={open.state}>
                            {open.text}
                          </p>
                        )}
                        <p className="sota-museum-index__mobile-facts">
                          {museum.hours} · {museum.entry}
                        </p>
                        <p className="sota-museum-index__mobile-facts">{museum.entrance}</p>
                      </div>
                      <ArrowRight size={20} aria-hidden="true" />
                    </Link>
                  </article>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
