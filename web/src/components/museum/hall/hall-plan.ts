import { museumAccents } from "@/lib/discovery"
import { museumGuides } from "@/lib/museum-guides"
import { type MuseumVisit, museumVisits } from "@/lib/museum-visit"

/** Floor plan of the hall, in metres. The visitor enters at `front` and looks toward `back`. */
export const HALL = {
  half: 5,
  front: 6,
  back: -31,
  height: 5.4,
  firstBay: -2,
  bayWidth: 7,
  pier: 2.5,
  bayDepth: 5.5,
  bayHeight: 3.8,
  eye: 1.6,
  start: { x: 0, z: 3.4 },
} as const

export type Point = { x: number; z: number }
export type Rect = { x0: number; x1: number; z0: number; z1: number }

export type Bay = {
  index: number
  slug: MuseumVisit["slug"]
  name: string
  nameEn: string
  accent: string
  soft: string
  tour: string
  detail: string
  /** -1 opens to the left of the nave, 1 to the right. */
  side: -1 | 1
  z0: number
  z1: number
  floor: Rect
}

export type Stop = {
  id: string
  /** Bay the work hangs in. -1 for the shop door at the end of the nave. */
  bay: number
  name: string
  year: string
  place: string
  text: string
  image: string
  alt: string
  /** Object in the 3D room of the same museum. */
  model?: string
  /** Centre of the work on its wall. */
  at: [number, number, number]
  /** Direction the wall faces. */
  normal: Point
  /** Largest size the frame may take on that wall. */
  max: { w: number; h: number }
  /** Where a visitor stands to look at it, and which way they face. */
  stand: Point
  yaw: number
}

export const SHOP_STOP = "cua-hang"
/** Body radius kept clear of every wall. */
const BODY = 0.45
/** How far back a visitor stands: further from the large work on the main wall. */
const VIEWING_DISTANCE = { main: 3.9, side: 3.4 }

export const bays: Bay[] = museumVisits.map((museum, index) => {
  const side = index % 2 === 0 ? -1 : 1
  const z1 = HALL.firstBay - Math.floor(index / 2) * (HALL.bayWidth + HALL.pier)
  const z0 = z1 - HALL.bayWidth
  const inner = side * HALL.half
  const outer = side * (HALL.half + HALL.bayDepth)
  return {
    index,
    slug: museum.slug,
    name: museum.name,
    nameEn: museum.nameEn,
    accent: museumAccents[museum.slug].accent,
    soft: museumAccents[museum.slug].soft,
    tour: museum.tour,
    detail: museum.detail,
    side,
    z0,
    z1,
    floor: { x0: Math.min(inner, outer), x1: Math.max(inner, outer), z0, z1 },
  }
})

/** Benches in the middle of the nave, level with the piers between bays. */
export const benches: Rect[] = [0, 1].map((row) => {
  const z = HALL.firstBay - HALL.bayWidth - HALL.pier / 2 - row * (HALL.bayWidth + HALL.pier)
  return { x0: -0.32, x1: 0.32, z0: z - 1, z1: z + 1 }
})

const nave: Rect = { x0: -HALL.half, x1: HALL.half, z0: HALL.back, z1: HALL.front }
// Each bay reaches one metre into the nave, so a body can pass through the opening.
const rooms: Rect[] = [
  nave,
  ...bays.map(({ floor, side }) =>
    side < 0 ? { ...floor, x1: floor.x1 + 1 } : { ...floor, x0: floor.x0 - 1 }
  ),
]

function inside({ x, z }: Point, rect: Rect, margin: number) {
  return (
    x >= rect.x0 + margin && x <= rect.x1 - margin && z >= rect.z0 + margin && z <= rect.z1 - margin
  )
}

/** Whether a visitor fits at this spot without touching a wall or a bench. */
export function canStand(point: Point) {
  return (
    rooms.some((rect) => inside(point, rect, BODY)) &&
    !benches.some((rect) => inside(point, rect, -BODY))
  )
}

/** One step of walking. A blocked step slides along the wall instead of stopping dead. */
export function slide(from: Point, to: Point): Point {
  if (canStand(to)) return to
  const alongX = { x: to.x, z: from.z }
  if (canStand(alongX)) return alongX
  const alongZ = { x: from.x, z: to.z }
  return canStand(alongZ) ? alongZ : from
}

/** Index of the bay a point is in, or -1 for the nave. */
export function regionOf({ x, z }: Point) {
  if (Math.abs(x) <= HALL.half) return -1
  return bays.find((bay) => bay.side === Math.sign(x) && z >= bay.z0 && z <= bay.z1)?.index ?? -1
}

export function areaName(region: number) {
  return bays[region]?.name ?? "Sảnh chính"
}

/** Points to walk through, in order. Leaves a bay through its opening before crossing the nave. */
export function route(from: Point, to: Point): Point[] {
  const here = regionOf(from)
  const there = regionOf(to)
  if (here === there) return [to]
  const lane = (point: Point, region: number): Point[] =>
    region < 0 ? [] : [{ x: bays[region].side * 2.4, z: point.z }]
  return [...lane(from, here), ...lane(to, there), to]
}

function facing(normal: Point) {
  return Math.atan2(normal.x, normal.z)
}

function hang(bay: Bay, slot: number): Pick<Stop, "at" | "normal" | "max" | "stand" | "yaw"> {
  const { side, z0, z1 } = bay
  const middle = side * (HALL.half + HALL.bayDepth / 2 + 0.15)
  if (slot === 0) {
    const normal = { x: -side, z: 0 }
    const wall = side * (HALL.half + HALL.bayDepth)
    const z = (z0 + z1) / 2
    return {
      at: [wall, 1.85, z],
      normal,
      max: { w: 3.1, h: 2.05 },
      stand: { x: wall - side * VIEWING_DISTANCE.main, z },
      yaw: facing(normal),
    }
  }
  // Slot 1 hangs on the wall nearer the entrance, slot 2 on the far one.
  const near = slot === 1
  const normal = { x: 0, z: near ? -1 : 1 }
  const wall = near ? z1 : z0
  return {
    at: [middle, 1.75, wall],
    normal,
    max: { w: 2.4, h: 1.7 },
    stand: { x: middle, z: wall + normal.z * VIEWING_DISTANCE.side },
    yaw: facing(normal),
  }
}

// A visitor walking in meets the near wall first, then the main wall, then the far one.
const HANGING_ORDER = [1, 0, 2]

export const stops: Stop[] = [
  ...bays.flatMap((bay) => {
    const works = museumGuides[bay.slug].highlights
    return HANGING_ORDER.filter((slot) => works[slot]).map((slot): Stop => {
      const { name, year, place, text, image, alt, model } = works[slot]
      return {
        id: `${bay.slug}-${slot}`,
        bay: bay.index,
        name,
        year,
        place,
        text,
        image,
        alt,
        model,
        ...hang(bay, slot),
      }
    })
  }),
  {
    id: SHOP_STOP,
    bay: -1,
    name: "Cửa hàng lưu niệm",
    year: "Cuối sảnh",
    place: "Bưu thiếp, sách và bản sao hiện vật",
    text: "Như mọi bảo tàng, lối ra đi qua cửa hàng. Món nào ở đây cũng gắn với một trong sáu bảo tàng bạn vừa đi qua.",
    image: "",
    alt: "",
    at: [0, 1.6, HALL.back],
    normal: { x: 0, z: 1 },
    max: { w: 2.6, h: 3.2 },
    stand: { x: 0, z: HALL.back + 5.6 },
    yaw: 0,
  },
]

export function stopById(id: string | null | undefined) {
  return stops.find((stop) => stop.id === id)
}

/** The main work of a bay, used when a visitor asks to go to that museum. */
export function mainStop(bay: number) {
  return (
    stops.find((stop) => stop.bay === bay && stop.id.endsWith("-0")) ??
    stops.find((stop) => stop.bay === bay)
  )
}

/**
 * The work a visitor is looking at: close enough to read, in the same room, and in front of them.
 * `yaw` turns left as it grows; at 0 the visitor looks toward the end of the hall.
 */
export function stopInView(position: Point, yaw: number): string | null {
  const region = regionOf(position)
  const look = { x: -Math.sin(yaw), z: -Math.cos(yaw) }
  let best: { id: string; score: number } | undefined
  for (const stop of stops) {
    if (stop.bay !== region) continue
    const dx = stop.at[0] - position.x
    const dz = stop.at[2] - position.z
    const distance = Math.hypot(dx, dz)
    // The shop door is tall and is read from further back than a picture.
    if (distance > (stop.bay < 0 ? 6.6 : 4.6) || distance < 0.01) continue
    const aim = (dx * look.x + dz * look.z) / distance
    if (aim < 0.6) continue
    const score = aim - distance * 0.04
    if (!best || score > best.score) best = { id: stop.id, score }
  }
  return best?.id ?? null
}
