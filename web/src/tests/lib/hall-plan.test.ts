import {
  HALL,
  SHOP_STOP,
  areaName,
  bays,
  benches,
  canStand,
  mainStop,
  regionOf,
  route,
  slide,
  stopById,
  stopInView,
  stops,
} from "@/components/museum/hall/hall-plan"
import { museumVisits } from "@/lib/museum-visit"
import { describe, expect, it } from "vitest"

describe("hall plan", () => {
  it("gives each museum one bay, three on each side of the nave", () => {
    expect(bays.map(({ slug }) => slug)).toEqual(museumVisits.map(({ slug }) => slug))
    expect(bays.filter(({ side }) => side === -1)).toHaveLength(3)
    expect(bays.filter(({ side }) => side === 1)).toHaveLength(3)
    for (const bay of bays) {
      expect(bay.z1 - bay.z0).toBe(HALL.bayWidth)
      expect(bay.z0).toBeGreaterThan(HALL.back)
      expect(bay.z1).toBeLessThan(HALL.front)
    }
  })

  it("hangs eighteen works and ends at the shop door", () => {
    const works = stops.filter(({ bay }) => bay >= 0)
    expect(works).toHaveLength(18)
    expect(new Set(stops.map(({ id }) => id)).size).toBe(stops.length)
    expect(stops.at(-1)?.id).toBe(SHOP_STOP)
    for (const bay of bays) expect(works.filter((work) => work.bay === bay.index)).toHaveLength(3)
    for (const work of works) expect(work.image).toMatch(/\.webp$/)
  })

  it("lets a visitor stand in front of every stop and see it from there", () => {
    for (const stop of stops) {
      expect(canStand(stop.stand), stop.id).toBe(true)
      expect(regionOf(stop.stand), stop.id).toBe(stop.bay)
      expect(stopInView(stop.stand, stop.yaw), stop.id).toBe(stop.id)
      // With their back to the wall, nobody is looking at the work.
      expect(stopInView(stop.stand, stop.yaw + Math.PI), stop.id).not.toBe(stop.id)
    }
  })

  it("sees nothing from the entrance", () => {
    expect(stopInView(HALL.start, 0)).toBeNull()
    expect(canStand(HALL.start)).toBe(true)
  })

  it("keeps visitors out of walls, piers and benches", () => {
    expect(canStand({ x: 0, z: HALL.front + 1 })).toBe(false)
    expect(canStand({ x: HALL.half - 0.1, z: 2 })).toBe(false)
    // The pier between the first and second bay on the right.
    expect(canStand({ x: 7, z: bays[1].z0 - 1 })).toBe(false)
    // The opening of a bay.
    expect(canStand({ x: HALL.half, z: (bays[1].z0 + bays[1].z1) / 2 })).toBe(true)
    const bench = benches[0]
    expect(canStand({ x: 0, z: (bench.z0 + bench.z1) / 2 })).toBe(false)
    expect(canStand({ x: 1.5, z: (bench.z0 + bench.z1) / 2 })).toBe(true)
  })

  it("slides along a wall instead of stopping", () => {
    const from = { x: 4.4, z: 2 }
    expect(slide(from, { x: 3.9, z: 1.5 })).toEqual({ x: 3.9, z: 1.5 })
    expect(slide(from, { x: 4.9, z: 1.5 })).toEqual({ x: 4.4, z: 1.5 })
    const corner = { x: 0, z: HALL.front - 0.5 }
    expect(slide(corner, { x: 0.3, z: HALL.front })).toEqual({ x: 0.3, z: corner.z })
    expect(slide({ x: 4.5, z: HALL.front - 0.5 }, { x: 5, z: HALL.front })).toEqual({
      x: 4.5,
      z: HALL.front - 0.5,
    })
  })

  it("names where the visitor is", () => {
    expect(regionOf({ x: 0, z: 0 })).toBe(-1)
    expect(regionOf({ x: -8, z: (bays[0].z0 + bays[0].z1) / 2 })).toBe(0)
    expect(regionOf({ x: 8, z: (bays[5].z0 + bays[5].z1) / 2 })).toBe(5)
    // Inside a pier there is no bay.
    expect(regionOf({ x: 8, z: bays[1].z0 - 1 })).toBe(-1)
    expect(areaName(-1)).toBe("Sảnh chính")
    expect(areaName(2)).toBe(museumVisits[2].name)
  })

  it("routes through the bay opening and across the nave", () => {
    const first = mainStop(0)
    const second = mainStop(1)
    if (!first || !second) throw new Error("missing stop")
    expect(route(HALL.start, { x: 2, z: -5 })).toEqual([{ x: 2, z: -5 }])
    expect(route(HALL.start, first.stand)).toEqual([{ x: -2.4, z: first.stand.z }, first.stand])
    expect(route(first.stand, second.stand)).toEqual([
      { x: -2.4, z: first.stand.z },
      { x: 2.4, z: second.stand.z },
      second.stand,
    ])
    expect(route(first.stand, { ...first.stand, z: first.stand.z + 1 })).toHaveLength(1)
    for (const point of route(first.stand, second.stand)) expect(canStand(point)).toBe(true)
  })

  it("finds stops by id and the main work of each bay", () => {
    expect(stopById("nope")).toBeUndefined()
    expect(stopById(null)).toBeUndefined()
    expect(stopById(SHOP_STOP)?.bay).toBe(-1)
    for (const bay of bays) expect(mainStop(bay.index)?.id).toBe(`${bay.slug}-0`)
    expect(mainStop(-1)?.id).toBe(SHOP_STOP)
    expect(mainStop(9)).toBeUndefined()
  })
})
