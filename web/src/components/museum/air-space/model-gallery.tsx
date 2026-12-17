"use client"

import { Box, Minus, Pause, Play, Plus, RotateCcw, RotateCw } from "lucide-react"
import Image from "next/image"
import { type KeyboardEvent, useEffect, useRef, useState } from "react"
import { ArtifactBrowser } from "../artifact-browser"
import { AIR_MUSEUM, type AirExhibit, airExhibits } from "./exhibits"
import type { AirStage } from "./stage"

type Status = { id: string; state: "loading" | "ready" | "error" }

function ModelViewer({ exhibit }: { exhibit: AirExhibit }) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<AirStage>()
  const [status, setStatus] = useState<Status>()
  const [unsupported, setUnsupported] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const state = unsupported ? "error" : status?.id === exhibit.id ? status.state : "loading"
  const ready = state === "ready"

  useEffect(() => {
    const mount = host.current
    if (!mount) return
    let live = true
    let current: AirStage | undefined
    import("./stage")
      .then(({ createAirStage }) => {
        if (!live) return
        current = createAirStage(mount, () => {
          if (live) setUnsupported(true)
        })
        setStage(current)
      })
      .catch(() => {
        if (live) setUnsupported(true)
      })

    return () => {
      live = false
      current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!stage) return
    const abort = new AbortController()
    stage
      .load(exhibit, abort.signal)
      .then(() => {
        if (!abort.signal.aborted) setStatus({ id: exhibit.id, state: "ready" })
      })
      .catch(() => {
        if (!abort.signal.aborted) setStatus({ id: exhibit.id, state: "error" })
      })
    return () => abort.abort()
  }, [stage, exhibit, attempt])

  useEffect(() => {
    stage?.spin(ready && spinning)
  }, [stage, ready, spinning])

  useEffect(() => {
    if (ready) stage?.reset()
  }, [stage, ready])

  function keyControls(event: KeyboardEvent<HTMLDivElement>) {
    if (!ready || !stage || event.target !== event.currentTarget) return
    switch (event.key) {
      case "ArrowLeft":
        stage.orbit(0.23)
        break
      case "ArrowRight":
        stage.orbit(-0.23)
        break
      case "ArrowUp":
        stage.orbit(0, -0.19)
        break
      case "ArrowDown":
        stage.orbit(0, 0.19)
        break
      case "+":
      case "=":
        stage.zoom(0.84)
        break
      case "-":
        stage.zoom(1.19)
        break
      case "Home":
        stage.reset()
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div className="air-viewer flight-local-viewer" data-renderer={state}>
      <div
        ref={host}
        className="air-canvas"
        tabIndex={ready ? 0 : undefined}
        role="application"
        aria-label={"Điều khiển mô hình " + exhibit.name}
        aria-describedby="air-viewer-help"
        onKeyDown={keyControls}
      />
      {!ready && (
        <div className="air-viewer-fallback">
          <div>
            <Image
              src={exhibit.image}
              alt={exhibit.imageAlt}
              fill
              sizes="(max-width: 780px) 90vw, 55vw"
            />
          </div>
          {state === "loading" ? (
            <p role="status">Đang chuẩn bị mô hình…</p>
          ) : (
            <div>
              <p role="status">
                {unsupported
                  ? "Thiết bị hiện không mở được chế độ 3D."
                  : "Chưa tải được mô hình 3D."}
              </p>
              {!unsupported && (
                <button
                  type="button"
                  className="air-inline"
                  onClick={() => {
                    setStatus({ id: exhibit.id, state: "loading" })
                    setAttempt(attempt + 1)
                  }}
                >
                  Tải lại mô hình
                </button>
              )}
            </div>
          )}
        </div>
      )}
      <div className="air-viewer-footer">
        <p id="air-viewer-help">Kéo để xoay. Dùng phím mũi tên hoặc các nút điều khiển.</p>
        <div className="air-model-tools" aria-label="Công cụ mô hình">
          <button
            type="button"
            aria-label="Xoay trái"
            title="Xoay trái"
            disabled={!ready}
            onClick={() => stage?.orbit(0.28)}
          >
            <RotateCcw size={17} />
          </button>
          <button
            type="button"
            aria-label="Xoay phải"
            title="Xoay phải"
            disabled={!ready}
            onClick={() => stage?.orbit(-0.28)}
          >
            <RotateCw size={17} />
          </button>
          <button
            type="button"
            aria-label="Thu nhỏ"
            title="Thu nhỏ"
            disabled={!ready}
            onClick={() => stage?.zoom(1.2)}
          >
            <Minus size={17} />
          </button>
          <button
            type="button"
            aria-label="Phóng to"
            title="Phóng to"
            disabled={!ready}
            onClick={() => stage?.zoom(0.83)}
          >
            <Plus size={17} />
          </button>
          <button
            type="button"
            aria-label="Đặt lại góc nhìn"
            title="Đặt lại góc nhìn"
            disabled={!ready}
            onClick={() => {
              setSpinning(false)
              stage?.reset()
            }}
          >
            <Box size={17} />
          </button>
          <button
            type="button"
            aria-label="Tự xoay"
            title={spinning ? "Dừng tự xoay" : "Tự xoay"}
            aria-pressed={spinning}
            disabled={!ready}
            onClick={() => setSpinning(!spinning)}
          >
            {spinning ? <Pause size={17} /> : <Play size={17} />}
          </button>
        </div>
      </div>
    </div>
  )
}

function era(year: number) {
  if (year < 1965) return "Tiên phong (1903–1964)"
  if (year < 1980) return "Kỷ nguyên vũ trụ (1965–1979)"
  if (year <= 2000) return "Trên quỹ đạo (1980–2000)"
  return "Thế kỷ XXI"
}

const exhibitsById = new Map(airExhibits.map((exhibit) => [exhibit.id, exhibit]))
const artifacts = airExhibits.map((exhibit) => ({
  ...exhibit,
  period: era(exhibit.year),
  subtitle: String(exhibit.year),
  search: [exhibit.keywords, ...(exhibit.catalogTitles ?? [])].join(" "),
  source: { href: exhibit.source, label: exhibit.credit },
}))

export function AirModelGallery() {
  return (
    <ArtifactBrowser
      museum="Hàng không và Vũ trụ"
      museumHref={AIR_MUSEUM}
      items={artifacts}
      renderModel={(id) => <ModelViewer exhibit={exhibitsById.get(id)!} />}
    />
  )
}
