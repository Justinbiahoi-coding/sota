"use client"

import { useVisitClock } from "@/components/site/use-visit-clock"
import { type FeaturedMuseum, getMuseumHours, getWashingtonDate } from "@/lib/museum-visit"

export function VisitHours({ museum }: { museum: FeaturedMuseum }) {
  const now = useVisitClock()
  const today = now ? getMuseumHours(museum, getWashingtonDate(now)) : undefined

  return (
    <span>
      <strong className="tabular-nums">
        {today === null
          ? "Đóng cửa hôm nay"
          : today
            ? `${today.opens}–${today.closes}`
            : museum.hours}
      </strong>
      {today && <span className="sota-hours-context">hôm nay</span>}
    </span>
  )
}
