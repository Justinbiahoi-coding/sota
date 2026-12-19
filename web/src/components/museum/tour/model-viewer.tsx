"use client"

import {
  ArrowLeft,
  ArrowRight,
  Box,
  Columns2,
  Expand,
  Lightbulb,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Shapes,
  X,
} from "lucide-react"
import Image from "next/image"
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import type { ModelStage } from "./model-stage"
import type { Hotspot, HotspotPosition, ModelControl, ModelExhibit } from "./types"
import "./model-viewer.css"

type Status = { id: string; state: "loading" | "ready" | "error" }
type Values = Record<string, number | string>
const EMPTY_HOTSPOTS: Hotspot[] = []

function startValues(controls: ModelControl[] = []): Values {
  return Object.fromEntries(controls.map(({ id, value }) => [id, value]))
}

/** Long captions stay on screen longer during the guided look. */
function readingTime(text: string) {
  return 3200 + text.length * 48
}

export function ModelViewer({
  exhibit,
  partner,
}: { exhibit: ModelExhibit; partner?: ModelExhibit }) {
  const root = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const markers = useRef<(HTMLButtonElement | null)[]>([])
  const [stage, setStage] = useState<ModelStage>()
  const [status, setStatus] = useState<Status>()
  const [unsupported, setUnsupported] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [raking, setRaking] = useState(false)
  const [angle, setAngle] = useState(150)
  const [clay, setClay] = useState(false)
  const [full, setFull] = useState(false)
  // Choices that belong to one object are forgotten when the visitor moves to the next.
  const [choices, setChoices] = useState<{
    id: string
    point?: number
    guided?: boolean
    compared?: boolean
    values: Values
  }>()
  const own =
    choices?.id === exhibit.id ? choices : { id: exhibit.id, values: startValues(exhibit.controls) }
  const { point, guided = false, compared = false, values } = own
  const state = unsupported ? "error" : status?.id === exhibit.id ? status.state : "loading"
  const ready = state === "ready"
  const hotspots = exhibit.hotspots ?? EMPTY_HOTSPOTS
  const current = point === undefined ? undefined : hotspots[point]

  function choose(change: Partial<typeof own>) {
    setChoices({ ...own, ...change })
  }

  const placeMarkers = useCallback((positions: HotspotPosition[]) => {
    positions.forEach(({ x, y, visible }, index) => {
      const marker = markers.current[index]
      if (!marker) return
      marker.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
      marker.dataset.visible = String(visible)
    })
  }, [])

  useEffect(() => {
    const mount = host.current
    if (!mount) return
    let live = true
    let created: ModelStage | undefined
    import("./model-stage")
      .then(({ createModelStage }) => {
        if (!live) return
        created = createModelStage(mount, {
          onContextLost: () => {
            if (live) setUnsupported(true)
          },
          onHotspots: placeMarkers,
        })
        setStage(created)
      })
      .catch(() => {
        if (live) setUnsupported(true)
      })
    return () => {
      live = false
      created?.dispose()
    }
  }, [placeMarkers])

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
    stage?.rake(raking && !exhibit.study, (angle * Math.PI) / 180)
  }, [stage, raking, angle, exhibit])
  useEffect(() => {
    stage?.clay(clay)
  }, [stage, clay])

  useEffect(() => {
    if (!stage || !ready || !partner || !compared) return
    const abort = new AbortController()
    stage.compare(partner, abort.signal).catch(() => {
      if (!abort.signal.aborted) setChoices((value) => value && { ...value, compared: false })
    })
    return () => {
      abort.abort()
      stage.compare(null, new AbortController().signal).catch(() => {})
    }
  }, [stage, ready, partner, compared])

  useEffect(() => {
    if (!stage || !ready || point === undefined) return
    stage.focus(point)
  }, [stage, ready, point])

  useEffect(() => {
    if (!guided || !ready || point === undefined) return
    const timer = setTimeout(() => {
      const next = point + 1
      setChoices(
        (value) =>
          value &&
          (next < hotspots.length ? { ...value, point: next } : { ...value, guided: false })
      )
    }, readingTime(hotspots[point].text))
    return () => clearTimeout(timer)
  }, [guided, ready, point, hotspots])

  useEffect(() => {
    const changed = () =>
      setFull(document.fullscreenElement === root.current && root.current !== null)
    document.addEventListener("fullscreenchange", changed)
    return () => document.removeEventListener("fullscreenchange", changed)
  }, [])

  function show(index: number | undefined, tour = false) {
    setSpinning(false)
    choose({ point: index, guided: tour, compared: false })
    if (index === undefined) stage?.reset()
  }

  function reset() {
    setSpinning(false)
    choose({ point: undefined, guided: false })
    stage?.reset()
  }

  function change(control: ModelControl, value: number | string) {
    choose({ values: { ...values, [control.id]: value } })
    stage?.control(control.id, value)
  }

  function moveLamp(event: PointerEvent<HTMLDivElement>) {
    if (!raking || exhibit.study || event.pointerType !== "mouse" || event.buttons) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - box.left - box.width / 2
    const y = box.height / 2 - (event.clientY - box.top)
    setAngle(Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360))
  }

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
        reset()
        break
      default:
        return
    }
    event.preventDefault()
  }

  const canFill = typeof document !== "undefined" && Boolean(document.fullscreenEnabled)

  return (
    <div ref={root} className="tour-viewer" data-renderer={state} data-full={full || undefined}>
      <div className="tour-viewer__stage">
        <div
          ref={host}
          className="tour-viewer__canvas"
          tabIndex={ready ? 0 : undefined}
          role="application"
          aria-label={"Điều khiển mô hình " + exhibit.name}
          aria-describedby="tour-viewer-help"
          onKeyDown={keyControls}
          onPointerMove={moveLamp}
          onPointerDown={() => {
            if (guided) choose({ guided: false })
          }}
        />
        <p id="tour-viewer-help" className="sr-only">
          Kéo để xoay. Dùng phím mũi tên để xoay, phím cộng và trừ để phóng to hoặc thu nhỏ, phím
          Home để trở về góc nhìn đầu.
        </p>
        {ready &&
          !compared &&
          hotspots.map((hotspot, index) => (
            <button
              key={hotspot.title}
              type="button"
              className="tour-viewer__point"
              data-visible="false"
              ref={(node) => {
                markers.current[index] = node
              }}
              aria-pressed={point === index}
              aria-label={`Điểm ${index + 1}: ${hotspot.title}`}
              onClick={() => show(point === index ? undefined : index)}
            >
              <span>{index + 1}</span>
            </button>
          ))}
        {compared && partner && (
          <div className="tour-viewer__pair" aria-hidden="true">
            <span>{exhibit.name}</span>
            <span>{partner.name}</span>
          </div>
        )}
        {!ready && (
          <div className="tour-viewer__waiting">
            <div>
              <Image
                src={exhibit.image}
                alt={exhibit.imageAlt}
                fill
                sizes="(max-width: 780px) 90vw, 55vw"
              />
            </div>
            {state === "loading" ? (
              <p role="status" className="tour-viewer__loading">
                Đang chuẩn bị mô hình…
              </p>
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
        <div className="tour-viewer__tools" role="group" aria-label="Công cụ mô hình">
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
            onClick={reset}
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
          {canFill && (
            <button
              type="button"
              aria-label="Toàn màn hình"
              title={full ? "Thoát toàn màn hình" : "Toàn màn hình"}
              aria-pressed={full}
              disabled={!ready}
              onClick={() => {
                ;(full ? document.exitFullscreen() : root.current?.requestFullscreen())?.catch(
                  () => {}
                )
              }}
            >
              {full ? <X size={17} /> : <Expand size={17} />}
            </button>
          )}
        </div>
      </div>

      <div className="tour-viewer__panel" inert={!ready}>
        <div className="tour-viewer__lenses" role="group" aria-label="Cách xem hiện vật">
          {hotspots.length > 0 && (
            <button
              type="button"
              aria-pressed={guided}
              onClick={() =>
                guided
                  ? choose({ guided: false })
                  : show(point !== undefined && point < hotspots.length - 1 ? point : 0, true)
              }
            >
              {guided ? (
                <Pause size={15} aria-hidden="true" />
              ) : (
                <Play size={15} aria-hidden="true" />
              )}
              {guided ? "Tạm dừng dẫn xem" : `Dẫn xem ${hotspots.length} điểm`}
            </button>
          )}
          {!exhibit.study && (
            <button type="button" aria-pressed={raking} onClick={() => setRaking(!raking)}>
              <Lightbulb size={15} aria-hidden="true" /> Ánh sáng xiên
            </button>
          )}
          <button type="button" aria-pressed={clay} onClick={() => setClay(!clay)}>
            <Shapes size={15} aria-hidden="true" /> Chỉ xem hình khối
          </button>
          {partner && (
            <button
              type="button"
              aria-pressed={compared}
              onClick={() => choose({ compared: !compared, point: undefined, guided: false })}
            >
              <Columns2 size={15} aria-hidden="true" /> So với {partner.name}
            </button>
          )}
        </div>

        {current && point !== undefined && (
          <div className="tour-viewer__note" key={point}>
            <p className="tour-viewer__count">
              {point + 1}
              <span> / {hotspots.length}</span>
            </p>
            <div aria-live="polite">
              <strong>{current.title}</strong>
              <p>{current.text}</p>
            </div>
            <div className="tour-viewer__steps">
              <button
                type="button"
                aria-label="Điểm trước"
                disabled={point === 0}
                onClick={() => show(point - 1)}
              >
                <ArrowLeft size={17} />
              </button>
              <button
                type="button"
                aria-label="Điểm tiếp theo"
                disabled={point === hotspots.length - 1}
                onClick={() => show(point + 1)}
              >
                <ArrowRight size={17} />
              </button>
              <button type="button" aria-label="Đóng chú giải" onClick={() => show(undefined)}>
                <X size={17} />
              </button>
            </div>
          </div>
        )}

        {raking && !exhibit.study && (
          <div className="tour-viewer__control">
            <label htmlFor="tour-lamp">Hướng đèn</label>
            <input
              id="tour-lamp"
              type="range"
              min={0}
              max={360}
              step={5}
              value={angle}
              onChange={(event) => setAngle(Number(event.target.value))}
            />
            <p>
              Đèn chiếu sát bề mặt làm nổi nét khắc và vết mòn. Di chuột trên mô hình để rê đèn.
            </p>
          </div>
        )}

        {exhibit.controls?.map((control) =>
          control.kind === "range" ? (
            <div className="tour-viewer__control" key={control.id}>
              <label htmlFor={"tour-" + control.id}>{control.label}</label>
              <input
                id={"tour-" + control.id}
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={Number(values[control.id])}
                onChange={(event) => change(control, Number(event.target.value))}
              />
              <p className="tour-viewer__ends">
                <span>{control.ends[0]}</span>
                <span>{control.ends[1]}</span>
              </p>
            </div>
          ) : (
            <fieldset className="tour-viewer__choice" key={control.id}>
              <legend>{control.label}</legend>
              {control.options.map((option) => (
                <label key={option.id}>
                  <input
                    type="radio"
                    name={"tour-" + control.id}
                    value={option.id}
                    checked={values[control.id] === option.id}
                    onChange={() => change(control, option.id)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>
          )
        )}
      </div>
    </div>
  )
}
