"use client"

import { useEffect, useState } from "react"
import { isChristmasInWashington, type FeaturedMuseum } from "@/lib/museum-visit"

export function VisitHours({ museum }: { museum: FeaturedMuseum }) {
  const [today, setToday] = useState<"regular" | "christmas">()

  useEffect(() => {
    const update = () => setToday(isChristmasInWashington(new Date()) ? "christmas" : "regular")
    const timer = window.setInterval(update, 60_000)
    window.addEventListener("focus", update)
    queueMicrotask(update)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("focus", update)
    }
  }, [])

  return (
    <span>
      <strong className="tabular-nums">{today === "christmas" ? "Đóng cửa hôm nay" : museum.hours}</strong>
      {today === "regular" && <span className="sota-hours-context">hôm nay</span>}
    </span>
  )
}
