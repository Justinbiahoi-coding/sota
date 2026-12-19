"use client"

import { useVisitClock } from "@/components/site/use-visit-clock"
import { museumAccents, museumBySlug, objectOfTheDay } from "@/lib/discovery"
import { getWashingtonDate } from "@/lib/museum-visit"
import { ArrowRight, Shuffle } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import type { CSSProperties } from "react"
import "./discovery.css"

const dateLabel = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

function nextDate(date: string) {
  const next = new Date(`${date}T12:00:00Z`)
  next.setUTCDate(next.getUTCDate() + 1)
  return next.toISOString().slice(0, 10)
}

/** One highlight a day, the same for every visitor; it changes at midnight in Washington. */
export function ObjectOfTheDay() {
  const now = useVisitClock()

  if (!now) {
    return (
      <article className="sota-daily" aria-busy="true" aria-label="Hiện vật của ngày">
        <div className="sota-daily__photo sota-loading-surface" />
        <div className="sota-daily__copy">
          <p className="sota-daily__when">Hiện vật của ngày</p>
        </div>
      </article>
    )
  }

  const today = getWashingtonDate(now)
  const item = objectOfTheDay(today)
  const tomorrow = objectOfTheDay(nextDate(today))
  const museum = museumBySlug(item.museum)
  const accent = museumAccents[item.museum]

  return (
    <article
      className="sota-daily"
      aria-labelledby="daily-title"
      style={{ "--accent": accent.accent, "--accent-soft": accent.soft } as CSSProperties}
    >
      <div className="sota-daily__photo">
        <Image src={item.image} alt={item.alt} fill sizes="(min-width: 960px) 30vw, 92vw" />
      </div>
      <div className="sota-daily__copy">
        <p className="sota-daily__when">
          Hiện vật của ngày, {dateLabel.format(new Date(`${today}T12:00:00Z`))}
        </p>
        <h3 id="daily-title">{item.name}</h3>
        <p className="sota-daily__meta">
          <span className="sota-chip">{museum.name}</span>
          <span>{item.year}</span>
        </p>
        <p className="sota-daily__text">{item.text}</p>
        <p className="sota-daily__place">{item.place}</p>
        <div className="sota-daily__actions">
          <Link href={`${museum.detail}#cam-nang`} className="sota-link">
            Xem trong cẩm nang <ArrowRight size={16} aria-hidden="true" />
          </Link>
          {item.model && (
            <Link href={`${museum.tour}#${item.model}`} className="sota-link">
              Xoay mô hình 3D <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
        <p className="sota-daily__next">
          <Shuffle size={15} aria-hidden="true" /> Ngày mai: {tomorrow.name}
        </p>
      </div>
    </article>
  )
}
