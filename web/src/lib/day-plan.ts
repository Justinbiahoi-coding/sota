import { type MuseumVisit, getMuseumHours, museumVisits } from "./museum-visit"

type Slug = MuseumVisit["slug"]

/** Latitude and longitude of each museum, rounded to about ten metres. */
export const museumPlaces: Record<Slug, [number, number]> = {
  "lich-su-tu-nhien": [38.8913, -77.0261],
  "hang-khong-vu-tru": [38.8881, -77.0199],
  "lich-su-hoa-ky": [38.8911, -77.03],
  "phong-tranh-chan-dung": [38.8978, -77.023],
  hirshhorn: [38.8882, -77.023],
  "nghe-thuat-chau-a": [38.888, -77.0274],
}

export const MAX_STOPS = 4
export const LUNCH_MINUTES = 45
/** Nobody should start lunch before this or be walking hungry long after it. */
const LUNCH_FROM = 12 * 60

export type PlanStop =
  | { kind: "museum"; slug: Slug; arrive: number; leave: number; walk: number; wait: number }
  | { kind: "lunch"; arrive: number; leave: number }

export type DayPlan = { stops: PlanStop[]; end: number; walking: number; late: Slug[] }

export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

export function toTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`
}

/** Minutes on foot at an easy pace, allowing for street corners and crossings. */
export function walkingMinutes(from: Slug, to: Slug) {
  if (from === to) return 0
  const [a, b] = [museumPlaces[from], museumPlaces[to]]
  const north = (a[0] - b[0]) * 111
  const east = (a[1] - b[1]) * 86.6
  return Math.max(5, Math.ceil((((Math.abs(north) + Math.abs(east)) / 4.5) * 60) / 5) * 5)
}

function orders<T>(items: T[]): T[][] {
  if (items.length < 2) return [items]
  return items.flatMap((item, index) =>
    orders(items.filter((_, other) => other !== index)).map((rest) => [item, ...rest])
  )
}

function walkThrough(order: Slug[], start: number, minutes: number, date: string): DayPlan {
  const stops: PlanStop[] = []
  const late: Slug[] = []
  let now = start
  let walking = 0
  let eaten = start >= LUNCH_FROM + 60
  order.forEach((slug, index) => {
    const museum = museumVisits.find((item) => item.slug === slug)!
    const hours = getMuseumHours(museum, date)
    const walk = index ? walkingMinutes(order[index - 1], slug) : 0
    walking += walk
    now += walk
    const opens = toMinutes(hours?.opens ?? museum.opens)
    if (!eaten && index && now >= LUNCH_FROM) {
      stops.push({ kind: "lunch", arrive: now, leave: now + LUNCH_MINUTES })
      now += LUNCH_MINUTES
      eaten = true
    }
    const arrive = Math.max(now, opens)
    const leave = arrive + minutes
    if (!hours || leave > toMinutes(hours.closes)) late.push(slug)
    stops.push({ kind: "museum", slug, arrive, leave, walk, wait: arrive - now })
    now = leave
  })
  return { stops, end: now, walking, late }
}

/** The order that fits the opening hours, finishes earliest and asks for the least walking. */
export function planDay(
  slugs: Slug[],
  { start = 600, minutes = 90, date = "" }: { start?: number; minutes?: number; date?: string } = {}
): DayPlan | null {
  if (!slugs.length) return null
  return orders(slugs.slice(0, MAX_STOPS))
    .map((order) => walkThrough(order, start, minutes, date))
    .reduce((best, plan) => {
      const score = (item: DayPlan) => item.late.length * 10_000 + item.end + item.walking
      return score(plan) < score(best) ? plan : best
    })
}
