import type { Museum as ApiMuseum, TimeSlot } from "@/lib/api/types"
import { formatPrice, museums } from "@/lib/mock-data"
import { museumPhotographs, type MuseumVisit } from "@/lib/museum-visit"

export type PassMuseum = {
  id?: string
  slug: string
  name: string
  nameEn: string
  image: string
  address: string
  opens: string
  closes: string
  highlights: string
}

export const MUSEUM_TRANSLATIONS: Record<string, number> = {
  "national-museum-of-natural-history": 0,
  "national-air-and-space-museum": 1,
  "national-museum-of-american-history": 2,
  "national-portrait-gallery": 3,
  "hirshhorn-museum-and-sculpture-garden": 4,
  "national-museum-of-asian-art": 5,
}

export const MUSEUM_HIGHLIGHTS: Record<string, string> = {
  "lich-su-tu-nhien": "Wankel T. Rex · Kim cương Hope",
  "hang-khong-vu-tru": "Wright Flyer 1903 · Apollo 11",
  "lich-su-hoa-ky": "Cờ Star-Spangled · Đệ nhất Phu nhân",
  "phong-tranh-chan-dung": "Chân dung Tổng thống · 23.000 tác phẩm",
  hirshhorn: "Điêu khắc ngoài trời · Nghệ thuật Đương đại",
  "nghe-thuat-chau-a": "Freer & Sackler · Cổ vật Á Đông",
}

export const DEFAULT_MUSEUMS: PassMuseum[] = museums.map((m) => ({
  slug: m.slug,
  name: m.name,
  nameEn: m.nameEn,
  image: museumPhotographs[m.slug as MuseumVisit["slug"]]?.src ?? m.image,
  address: m.address,
  opens: m.opens,
  closes: m.closes,
  highlights: MUSEUM_HIGHLIGHTS[m.slug] ?? "Bộ sưu tập thường trực · Vào cửa tự do",
}))

export const SLOT_META: Record<
  TimeSlot,
  { label: string; crowdLevel: number; crowdText: string }
> = {
  "09:00-11:00": {
    label: "Sáng sớm · Ánh sáng ban mai",
    crowdLevel: 2,
    crowdText: "Rất thoáng",
  },
  "11:00-13:00": {
    label: "Giữa trưa · Tham quan trọng điểm",
    crowdLevel: 4,
    crowdText: "Đông vừa",
  },
  "14:00-16:00": {
    label: "Đầu chiều · Khung giờ tiêu chuẩn",
    crowdLevel: 3,
    crowdText: "Tiêu chuẩn",
  },
  "16:00-18:00": {
    label: "Cuối chiều · Không gian yên tĩnh",
    crowdLevel: 2,
    crowdText: "Yên tĩnh",
  },
}

const WEEKDAYS_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const
const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })
const dayFmt = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeZone: "UTC" })

export function resolveInitialMuseumSlug(selected: string | null): string {
  if (!selected) return ""
  const mappedIndex = MUSEUM_TRANSLATIONS[selected]
  if (mappedIndex !== undefined && museums[mappedIndex]) {
    return museums[mappedIndex].slug
  }
  return selected
}

export function museumFromApi(result: ApiMuseum): PassMuseum {
  const mappedIndex = MUSEUM_TRANSLATIONS[result.slug]
  const local = mappedIndex !== undefined ? DEFAULT_MUSEUMS[mappedIndex] : undefined
  const slug = local?.slug ?? result.slug

  return {
    id: result.id,
    slug,
    name: local?.name ?? result.name,
    nameEn: result.name,
    image: local?.image ?? "/fossil-hall.webp",
    address: result.address ?? local?.address ?? "National Mall, Washington, D.C.",
    opens: local?.opens ?? "10:00",
    closes: local?.closes ?? "17:30",
    highlights: MUSEUM_HIGHLIGHTS[slug] ?? "Bộ sưu tập thường trực · Vào cửa tự do",
  }
}

export function isSelectionValid(options: PassMuseum[], selection: string): boolean {
  return Boolean(selection && options.some((museum) => museum.slug === selection))
}

export function formatTicketPrice(value: number, live: boolean): string {
  return value === 0 ? "Miễn phí" : live ? money.format(value) : formatPrice(value)
}

export function formatVisitDate(value: string): string {
  return value ? dayFmt.format(new Date(`${value}T00:00:00Z`)) : ""
}

export function getTodayUtcPlus7(nowMs: number = Date.now()): string {
  return new Date(nowMs + 7 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export function buildUpcomingDays(baseDateStr: string, count = 7) {
  if (!baseDateStr) return []
  const [y, m, d] = baseDateStr.split("-").map(Number)
  if (!y || !m || !d) return []
  const items: Array<{ iso: string; weekday: string; dayNum: string; monthLabel: string }> = []
  for (let i = 0; i < count; i += 1) {
    const dt = new Date(Date.UTC(y, m - 1, d + i))
    const iso = dt.toISOString().slice(0, 10)
    const weekday = WEEKDAYS_VI[dt.getUTCDay()]
    const dayNum = String(dt.getUTCDate()).padStart(2, "0")
    const monthLabel = `TH${dt.getUTCMonth() + 1}`
    items.push({ iso, weekday, dayNum, monthLabel })
  }
  return items
}

export function buildVisitIcsContent({
  museumName,
  address,
  date,
  slot,
  code,
}: {
  museumName: string
  address: string
  date: string
  slot: string
  code: string
}): string {
  const [startRaw = "09:00", endRaw = "11:00"] = slot.split("-")
  const ymd = date.replaceAll("-", "")
  const startHm = startRaw.replace(":", "")
  const endHm = endRaw.replace(":", "")
  const dtStart = `${ymd}T${startHm}00`
  const dtEnd = `${ymd}T${endHm}00`
  const uid = `${code}@sota.smithsonian.local`

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SOTA//Smithsonian Timed-Entry Pass//VI",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${ymd}T000000Z`,
    `DTSTART;TZID=America/New_York:${dtStart}`,
    `DTEND;TZID=America/New_York:${dtEnd}`,
    `SUMMARY:Tham quan ${museumName} · Vé ${code}`,
    `LOCATION:${address}`,
    `DESCRIPTION:Mã vào cổng SOTA: ${code}. Vui lòng có mặt trước khung giờ tham quan 15 phút.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}

