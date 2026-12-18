"use client"

import type { MuseumVisit } from "@/lib/museum-visit"
import { ArtifactBrowser } from "../artifact-browser"
import { ModelViewer } from "./model-viewer"
import type { TourRoom as Room } from "./rooms/shared"

export function TourRoom({ museum, room }: { museum: MuseumVisit; room: Room }) {
  const { intro, artifacts, exhibits, partners } = room
  return (
    <ArtifactBrowser
      room={museum.slug}
      museum={museum.name}
      museumHref={museum.detail}
      intro={intro}
      items={artifacts}
      renderModel={(id) => <ModelViewer exhibit={exhibits[id]} partner={exhibits[partners[id]]} />}
    />
  )
}
