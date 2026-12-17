import {
  ORNAMENT_BOTTOM,
  ORNAMENT_LEFT,
  ORNAMENT_RIGHT,
  ORNAMENT_TOP,
} from "@/components/home/ornament-assets"
import { PaintCanvas } from "@/components/site/paint-canvas"
import type { ReactNode } from "react"

const GOLD = "sepia(1) hue-rotate(5deg) saturate(5) brightness(1.1)"
const TILE_H = 66
const TILE_W = 67

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: "relative" }}>
      {/* Top border */}
      <div
        aria-hidden="true"
        style={{
          height: TILE_H,
          backgroundImage: `url("${ORNAMENT_TOP}")`,
          backgroundRepeat: "repeat-x",
          backgroundSize: `212px ${TILE_H}px`,
          filter: GOLD,
        }}
      />

      {/* Middle: left strip | content | right strip */}
      <div style={{ display: "flex" }}>
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            width: TILE_W,
            backgroundImage: `url("${ORNAMENT_LEFT}")`,
            backgroundRepeat: "repeat-y",
            backgroundSize: `${TILE_W}px 214px`,
            filter: GOLD,
          }}
        />

        <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
          <PaintCanvas />
          {children}
        </div>

        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            width: TILE_W,
            backgroundImage: `url("${ORNAMENT_RIGHT}")`,
            backgroundRepeat: "repeat-y",
            backgroundSize: `${TILE_W}px 214px`,
            filter: GOLD,
          }}
        />
      </div>

      {/* Bottom border */}
      <div
        aria-hidden="true"
        style={{
          height: TILE_H,
          backgroundImage: `url("${ORNAMENT_BOTTOM}")`,
          backgroundRepeat: "repeat-x",
          backgroundSize: `212px ${TILE_H}px`,
          filter: GOLD,
        }}
      />
    </div>
  )
}
