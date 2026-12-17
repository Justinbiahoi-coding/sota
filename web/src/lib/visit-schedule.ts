import { TIME_SLOTS, type TimeSlot } from "@/lib/api/types"
import {
  type MuseumVisit,
  WASHINGTON_TIME_ZONE,
  getMuseumHours,
  getWashingtonDate,
} from "@/lib/museum-visit"

const washingtonClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: WASHINGTON_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

export function isVisitDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

type VisitSchedule = {
  hours: ReturnType<typeof getMuseumHours>
  slots: TimeSlot[]
  issue: "invalid" | "closed" | null
}

export function getVisitSchedule(
  museum: MuseumVisit | undefined,
  date: string,
  now: Date
): VisitSchedule {
  const today = getWashingtonDate(now)
  if (!isVisitDate(date) || date < today) return { hours: null, slots: [], issue: "invalid" }
  const hours = museum ? getMuseumHours(museum, date) : null
  if (museum && !hours) return { hours: null, slots: [], issue: "closed" }
  const cutoff = date === today ? washingtonClock.format(now) : ""
  const slots = TIME_SLOTS.filter((slot) => {
    const [start, end] = slot.split("-")
    return (!cutoff || start > cutoff) && (!hours || (start >= hours.opens && end <= hours.closes))
  })

  return { hours, slots, issue: null }
}
