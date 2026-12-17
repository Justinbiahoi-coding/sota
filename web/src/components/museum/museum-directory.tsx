"use client"

import { type MuseumVisit, museumPhotographs, museumVisits } from "@/lib/museum-visit"
import { ArrowRight, ArrowUpRight, Clock3, MapPin } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

export function MuseumDirectory({ standalone = false }: { standalone?: boolean }) {
  const [selected, setSelected] = useState<MuseumVisit>(museumVisits[0])
  const photo = museumPhotographs[selected.slug]
  const Heading = standalone ? "h1" : "h2"

  useEffect(() => {
    function selectHash() {
      const match = museumVisits.find(({ slug }) => "#" + slug === window.location.hash)
      if (match) setSelected(match)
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
            <p className="sota-museum-index__eyebrow">Smithsonian · Washington, D.C.</p>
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

        <div className="sota-museum-index__layout">
          <figure className="sota-museum-index__feature">
            <div className="sota-museum-index__frame" key={photo.src}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 46vw, (min-width: 768px) 39vw, 1px"
                preload={standalone && selected === museumVisits[0]}
              />
            </div>
            <figcaption className="sota-museum-index__caption">
              <p>{selected.nameEn}</p>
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
              return (
                <li key={museum.slug}>
                  <article
                    id={museum.slug}
                    data-preview={current}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setSelected(museum)
                    }}
                    onFocus={() => setSelected(museum)}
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
