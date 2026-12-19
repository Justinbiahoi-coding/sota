"use client"

import { ArtifactBrowser } from "../artifact-browser"
import { ModelViewer } from "../tour/model-viewer"
import type { ModelExhibit } from "../tour/types"
import { airDetails } from "./details"
import { AIR_FOLDER, AIR_MUSEUM, airExhibits } from "./exhibits"

function era(year: number) {
  if (year < 1965) return "Tiên phong (1903–1964)"
  if (year < 1980) return "Kỷ nguyên vũ trụ (1965–1979)"
  if (year <= 2000) return "Trên quỹ đạo (1980–2000)"
  return "Thế kỷ XXI"
}

const models = new Map(
  airExhibits.map(({ id, name, image, imageAlt, files, viewingAngle }): [string, ModelExhibit] => [
    id,
    {
      id,
      name,
      image,
      imageAlt,
      viewingAngle,
      hotspots: airDetails[id]?.hotspots,
      exposure: 0.86,
      files: files.map((file) => AIR_FOLDER + file),
      standUpright: id === "saturn",
    },
  ])
)
const artifacts = airExhibits.map((exhibit) => ({
  ...exhibit,
  period: era(exhibit.year),
  subtitle: String(exhibit.year),
  search: [exhibit.keywords, ...(exhibit.catalogTitles ?? [])].join(" "),
  scale: airDetails[exhibit.id]?.scale,
  thread: airDetails[exhibit.id]?.thread,
  source: { href: exhibit.source, label: exhibit.credit },
}))

export function AirModelGallery() {
  return (
    <ArtifactBrowser
      room="hang-khong-vu-tru"
      museum="Hàng không và Vũ trụ"
      museumHref={AIR_MUSEUM}
      items={artifacts}
      renderModel={(id) => <ModelViewer exhibit={models.get(id)!} />}
    />
  )
}
