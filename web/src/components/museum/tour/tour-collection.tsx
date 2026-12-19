"use client"

import { museumAccents } from "@/lib/discovery"
import type { MuseumVisit } from "@/lib/museum-visit"
import { STAMP_GOAL, clearPassport, useTourPassport } from "@/lib/tour-passport"
import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import type { CSSProperties } from "react"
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
      className="sota-editorial-section sota-section-surface sota-tours-section"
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

        <div className="sota-tours__header-row">
          <p className="sota-tours__lead">
            {stamps === rooms.length
              ? "Hộ chiếu của bạn đã kín. Cảm ơn bạn đã đi hết sáu phòng."
              : `Mở ${STAMP_GOAL} hiện vật 3D trong một phòng để nhận con dấu của bảo tàng đó.`}
          </p>
          <ul className="sota-tours__passport-bar" aria-hidden="true">
            {rooms.map(({ slug }) => {
              const filled = Boolean(passport[slug]?.stamped)
              return (
                <li
                  key={slug}
                  data-filled={filled || undefined}
                  style={{ "--accent": museumAccents[slug].accent } as CSSProperties}
                />
              )
            })}
          </ul>
        </div>

        <ul className="sota-tours" data-reveal="group">
          {rooms.map(({ slug, name, href, image, teaser, count }) => {
            const visit = passport[slug]
            return (
              <li key={slug} style={{ "--accent": museumAccents[slug].accent } as CSSProperties}>
                <Link href={href}>
                  <span className="sota-tours__image">
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 960px) 30vw, (min-width: 600px) 46vw, 92vw"
                    />
                    <span className="sota-tours__pill">{count} hiện vật 3D</span>
                  </span>
                  <span className="sota-tours__copy">
                    <strong>{name}</strong>
                    <span className="sota-tours__teaser">{teaser}</span>
                    <span className="sota-tours__meta">
                      <span className="sota-tours__count">
                        {visit?.seen.length
                          ? `Đã mở ${Math.min(visit.seen.length, count)} / ${count}`
                          : `${count} hiện vật`}
                      </span>
                      <span className="sota-tours__cta">
                        Khám phá phòng 3D <ArrowRight size={14} aria-hidden="true" />
                      </span>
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

        <div className="sota-tours__community-bridge">
          <div>
            <h3>Đã ghé một trong sáu bảo tàng?</h3>
            <p>
              Chia sẻ góc nhìn, chấm sao và đọc ghi chép từ những khách tham quan khác trong Cộng
              đồng.
            </p>
          </div>
          <Link href="/cong-dong" className="gallery-action">
            Mở Cộng đồng & đánh giá <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
