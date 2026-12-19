import { existsSync, statSync } from "node:fs"
import { join } from "node:path"
import { airDetails } from "@/components/museum/air-space/details"
import { airExhibits } from "@/components/museum/air-space/exhibits"
import { americanHistory } from "@/components/museum/tour/rooms/american-history"
import { asianArt } from "@/components/museum/tour/rooms/asian-art"
import { hirshhorn } from "@/components/museum/tour/rooms/hirshhorn"
import { portrait } from "@/components/museum/tour/rooms/portrait"
import { museumGuides } from "@/lib/museum-guides"
import { museumVisits } from "@/lib/museum-visit"
import { specimens } from "@/lib/natural-history-specimens"
import { describe, expect, it } from "vitest"

const onDisk = (path: string) => existsSync(join(process.cwd(), "public", path))

const roomObjects: Record<string, string[]> = {
  "lich-su-tu-nhien": specimens.map(({ id }) => id),
  "hang-khong-vu-tru": airExhibits.map(({ id }) => id),
  "lich-su-hoa-ky": americanHistory.artifacts.map(({ id }) => id),
  "phong-tranh-chan-dung": portrait.artifacts.map(({ id }) => id),
  hirshhorn: hirshhorn.artifacts.map(({ id }) => id),
  "nghe-thuat-chau-a": asianArt.artifacts.map(({ id }) => id),
}

function expectLink(href: string) {
  const [path, object] = href.split("#")
  const slug = path.replace("/tham-quan/", "")
  if (path.startsWith("/tham-quan/")) expect(roomObjects[slug], href).toContain(object)
  else
    expect(
      museumVisits.map(({ detail }) => String(detail)),
      href
    ).toContain(path)
}

describe("museum guides", () => {
  it.each(museumVisits.map(({ slug }) => slug))("has a complete guide for %s", (slug) => {
    const guide = museumGuides[slug]
    expect(guide.highlights.length).toBeGreaterThanOrEqual(3)
    expect(guide.routes.map(({ minutes }) => minutes)).toEqual([60, 120])
    expect(guide.tips.length).toBeGreaterThanOrEqual(3)
    expect(guide.access.length).toBeGreaterThan(0)
    expect(guide.metro.station).not.toBe("")
    for (const { image, alt, model } of guide.highlights) {
      expect(onDisk(image), image).toBe(true)
      expect(alt).not.toBe("")
      if (model) expect(roomObjects[slug]).toContain(model)
    }
  })

  it("keeps highlight photographs light", () => {
    const photos = Object.values(museumGuides)
      .flatMap(({ highlights }) => highlights.map(({ image }) => image))
      .filter((image) => image.includes("/highlights/"))
    for (const photo of photos)
      expect(statSync(join(process.cwd(), "public", photo)).size, photo).toBeLessThan(200 * 1024)
  })
})

describe("3D rooms", () => {
  it.each(Object.entries({ americanHistory, portrait, hirshhorn, asianArt }))(
    "%s has every file, link and partner it names",
    (_, room) => {
      expect(room.artifacts.length).toBeGreaterThanOrEqual(5)
      for (const artifact of room.artifacts) {
        const exhibit = room.exhibits[artifact.id]
        for (const file of [
          artifact.image,
          ...exhibit.files,
          ...(artifact.scale ? [artifact.scale.image] : []),
        ])
          expect(onDisk(file), file).toBe(true)
        expect(Boolean(exhibit.study)).toBe(exhibit.files.length === 0)
        if (exhibit.study) expect(artifact.imageCaption).toContain("không phải bản quét")
        else
          expect(artifact.source?.href).toMatch(
            /^https:\/\/3d\.si\.edu\/object\/3d\/[\w-]+:[\da-f-]{36}$/
          )
        if (artifact.thread) expectLink(artifact.thread.href)
        for (const { part } of exhibit.hotspots ?? [])
          if (part !== undefined) expect(exhibit.files[part]).toBeDefined()
        for (const control of exhibit.controls ?? []) {
          if (control.kind === "range" && control.move)
            expect(exhibit.files[control.move.file]).toBeDefined()
        }
      }
      for (const partner of Object.values(room.partners))
        expect(room.exhibits[partner]).toBeDefined()
    }
  )

  it("annotates every aviation model", () => {
    for (const { id } of airExhibits) {
      const { hotspots, scale, thread } = airDetails[id]
      expect(hotspots.length).toBeGreaterThanOrEqual(2)
      if (scale) expect(onDisk(scale.image), scale.image).toBe(true)
      if (thread) expectLink(thread.href)
    }
  })
})
