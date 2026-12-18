"use client"

import type { MuseumVisit } from "@/lib/museum-visit"
import { STAMP_GOAL, clearPassport, useTourPassport } from "@/lib/tour-passport"
import Image from "next/image"
import Link from "next/link"
import { TourStamp } from "./stamp"
import "./tour-collection.css"

export type TourSummary = {
  slug: MuseumVisit["slug"]
  name: string
  href: string
  image: string
  teaser: string
  count: number
}

/** All six 3D rooms, with the visitor's passport stamps. */
export function TourCollection({ rooms }: { rooms: TourSummary[] }) {
  const passport = useTourPassport()
  const stamps = rooms.filter(({ slug }) => passport[slug]?.stamped).length
  const started = rooms.some(({ slug }) => passport[slug]?.seen.length)
  return (
    <section
      className="sota-editorial-section sota-section-surface"
      id="phong-trung-bay-3d"
      aria-labelledby="tours-title"
    >
      <div className="gallery-wrap">
        <div className="sota-section-heading">
          <h2 id="tours-title">Sáu phòng 3D</h2>
          <p className="sota-tours__progress">
            <strong>
              {stamps} / {rooms.length}
            </strong>{" "}
            con dấu
          </p>
        </div>
        <p className="sota-tours__lead">
          {stamps === rooms.length
            ? "Hộ chiếu của bạn đã kín. Cảm ơn bạn đã đi hết sáu phòng."
            : `Mở ${STAMP_GOAL} hiện vật 3D trong một phòng để nhận con dấu của bảo tàng đó.`}
        </p>
        <ul className="sota-tours" data-reveal="group">
          {rooms.map(({ slug, name, href, image, teaser, count }) => {
            const visit = passport[slug]
            return (
              <li key={slug}>
                <Link href={href}>
                  <span className="sota-tours__image">
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 960px) 30vw, (min-width: 600px) 46vw, 92vw"
                    />
                  </span>
                  <span className="sota-tours__copy">
                    <strong>{name}</strong>
                    <span>{teaser}</span>
                    <span className="sota-tours__count">
                      {visit?.seen.length
                        ? `Đã mở ${Math.min(visit.seen.length, count)} / ${count}`
                        : `${count} hiện vật`}
                    </span>
                  </span>
                  <TourStamp slug={slug} name={name} date={visit?.stamped} />
                </Link>
              </li>
            )
          })}
        </ul>
        {started && (
          <p className="sota-tours__reset">
            Hộ chiếu chỉ lưu trên thiết bị này.{" "}
            <button type="button" onClick={clearPassport}>
              Xóa hộ chiếu
            </button>
          </p>
        )}
      </div>
    </section>
  )
}
