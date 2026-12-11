"use client"

import { useEffect, useState } from "react"

export function useVisitClock() {
  const [now, setNow] = useState<Date>()

  useEffect(() => {
    const update = () => setNow(new Date())
    queueMicrotask(update)
    const timer = window.setInterval(update, 30_000)
    window.addEventListener("focus", update)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("focus", update)
    }
  }, [])

  return now
}
