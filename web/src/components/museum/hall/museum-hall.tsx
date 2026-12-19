"use client"

import { ArrowLeft, ArrowRight, ArrowUp, Box, CircleHelp, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react"
import { HALL, SHOP_STOP, areaName, bays, mainStop, stopById, stops } from "./hall-plan"
import type { HallStage } from "./hall-stage"
import { HallWall } from "./hall-wall"
import "./museum-hall.css"

const works = stops.filter((stop) => stop.bay >= 0)
const OUTER = HALL.half + HALL.bayDepth
const LENGTH = HALL.front - HALL.back

function mapPlace(x: number, z: number) {
  return { x: x + OUTER, y: z - HALL.back }
}

function walkerTransform(x: number, z: number, yaw: number) {
  const { x: left, y: top } = mapPlace(x, z)
  return `translate(${left.toFixed(2)} ${top.toFixed(2)}) rotate(${((-yaw * 180) / Math.PI).toFixed(1)})`
}

/** A hall to walk through: six bays, one per museum, with their best-known objects on the walls. */
export function MuseumHall() {
  const dialog = useRef<HTMLDialogElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const walker = useRef<SVGGElement>(null)
  const stage = useRef<HallStage | null>(null)
  const cursor = useRef(-1)
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading")
  const [focus, setFocus] = useState<string | null>(null)
  const [area, setArea] = useState(-1)
  const [seen, setSeen] = useState<string[]>([])
  const [help, setHelp] = useState(true)

  useEffect(() => {
    const mount = host.current
    const keyboard = dialog.current
    if (!open || !mount || !keyboard) return
    let live = true
    import("./hall-stage")
      .then(({ createHallStage }) => {
        if (!live) return
        stage.current = createHallStage(mount, keyboard, {
          onFocus(id) {
            setFocus(id)
            if (!id) return
            cursor.current = stops.findIndex((stop) => stop.id === id)
            setSeen((list) => (list.includes(id) ? list : [...list, id]))
          },
          onArea: setArea,
          onMove(x, z, yaw) {
            walker.current?.setAttribute("transform", walkerTransform(x, z, yaw))
          },
          onLost() {
            setStatus("failed")
          },
        })
        setStatus("ready")
      })
      .catch(() => {
        if (live) setStatus("failed")
      })
    return () => {
      live = false
      stage.current?.dispose()
      stage.current = null
    }
  }, [open])

  function enter() {
    setStatus("loading")
    setFocus(null)
    setArea(-1)
    cursor.current = -1
    setOpen(true)
    if (!dialog.current?.open) dialog.current?.showModal()
  }

  function leave() {
    setOpen(false)
    dialog.current?.close()
  }

  function walkTo(id: string) {
    cursor.current = stops.findIndex((stop) => stop.id === id)
    setHelp(false)
    stage.current?.walkTo(id)
  }

  function go(step: 1 | -1) {
    const from = cursor.current < 0 && step < 0 ? 0 : cursor.current
    walkTo(stops[(from + step + stops.length) % stops.length].id)
  }

  function lean(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty(
      "--lean",
      (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3)
    )
  }

  const stop = stopById(focus)
  const bay = stop ? bays[stop.bay] : undefined
  const ready = status === "ready"
  const viewed = seen.filter((id) => id !== SHOP_STOP).length
  const start = mapPlace(HALL.start.x, HALL.start.z)

  return (
    <>
      <section className="sota-hall-intro" aria-labelledby="hall-title" onPointerMove={lean}>
        <HallWall eager />
        <div className="gallery-wrap sota-hall-intro__copy">
          <h1 id="hall-title">Sảnh Sota</h1>
          <p>
            Mười tám hiện vật của sáu bảo tàng Smithsonian, treo trong một sảnh bạn tự đi bộ qua.
            Dừng trước món nào, bảng chú thích của món đó hiện ra.
          </p>
          <div className="sota-hall-intro__actions">
            <button type="button" className="gallery-action" onClick={enter}>
              <Box size={18} aria-hidden="true" /> Vào sảnh 3D
            </button>
            <a href="#trong-sanh" className="sota-link">
              Xem danh sách hiện vật
            </a>
          </div>
          <ul className="sota-hall-intro__facts">
            <li>
              <strong>{bays.length} gian</strong> mỗi bảo tàng một gian
            </li>
            <li>
              <strong>{works.length} hiện vật</strong> kèm chú thích
            </li>
            <li>
              <strong>Nhẹ dữ liệu</strong> ảnh chỉ tải khi bạn tới gần
            </li>
          </ul>
        </div>
      </section>

      <section
        className="gallery-wrap sota-hall-list"
        id="trong-sanh"
        aria-labelledby="hall-list-title"
      >
        <div className="sota-section-heading">
          <h2 id="hall-list-title">Trong sảnh có gì</h2>
          <p>
            {viewed > 0
              ? `Bạn đã dừng trước ${viewed} / ${works.length} hiện vật.`
              : "Thứ tự dưới đây cũng là thứ tự bạn gặp khi đi từ cửa vào."}
          </p>
        </div>
        <ol className="sota-hall-list__bays">
          {bays.map((room) => (
            <li
              key={room.slug}
              style={{ "--accent": room.accent, "--accent-soft": room.soft } as CSSProperties}
            >
              <h3>{room.name}</h3>
              <ul>
                {works
                  .filter((work) => work.bay === room.index)
                  .map((work) => (
                    <li key={work.id} data-seen={seen.includes(work.id)}>
                      <span className="sota-hall-list__thumb">
                        <Image src={work.image} alt={work.alt} fill sizes="72px" />
                      </span>
                      <span>
                        <strong>{work.name}</strong>
                        <span>{work.year}</span>
                      </span>
                    </li>
                  ))}
              </ul>
              <p>
                <Link href={room.tour} className="sota-link">
                  Phòng hiện vật 3D <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href={room.detail} className="sota-link">
                  Trang bảo tàng
                </Link>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <dialog
        ref={dialog}
        className="sota-hall"
        aria-label="Sảnh Sota 3D"
        data-status={status}
        onClose={() => {
          if (!dialog.current?.open) setOpen(false)
        }}
      >
        <div ref={host} className="sota-hall__view" tabIndex={-1} />

        {status === "loading" && <output className="sota-hall__state">Đang mở cửa sảnh…</output>}
        {status === "failed" && (
          <div className="sota-hall__state" role="alert">
            <p>
              <strong>Thiết bị này không dựng được sảnh 3D.</strong>
            </p>
            <p>Bạn vẫn xem được cả mười tám hiện vật trong danh sách bên dưới trang.</p>
            <button type="button" className="gallery-action" onClick={leave}>
              Về danh sách
            </button>
          </div>
        )}

        <header className="sota-hall__top">
          <p
            className="sota-hall__where"
            aria-live="polite"
            style={{ "--accent": bays[area]?.accent ?? "#141414" } as CSSProperties}
          >
            {areaName(area)}
          </p>
          <p className="sota-hall__seen">
            Đã xem <strong>{viewed}</strong> / {works.length}
          </p>
          <button
            type="button"
            className="sota-hall__tool"
            aria-pressed={help}
            aria-label="Cách đi lại"
            onClick={() => setHelp(!help)}
          >
            <CircleHelp size={18} aria-hidden="true" />
          </button>
          <button type="button" className="sota-hall__tool sota-hall__leave" onClick={leave}>
            <X size={18} aria-hidden="true" /> <span>Rời sảnh</span>
          </button>
        </header>

        {ready && help && (
          <div className="sota-hall__help">
            <h2>Cách đi lại</h2>
            <ul>
              <li>
                <strong>Nhìn quanh</strong> kéo chuột hoặc vuốt ngón tay
              </li>
              <li>
                <strong>Đi tới</strong> bấm vào sàn hoặc vào một hiện vật
              </li>
              <li className="sota-hall__help-keys">
                <strong>Bàn phím</strong> W A S D hoặc phím mũi tên, lăn chuột để tiến lùi
              </li>
            </ul>
            <button type="button" className="gallery-action" onClick={() => setHelp(false)}>
              Bắt đầu đi
            </button>
          </div>
        )}

        {ready && stop && (
          <aside
            className="sota-hall__placard"
            aria-live="polite"
            style={{ "--accent": bay?.accent ?? "#141414" } as CSSProperties}
          >
            <p className="sota-hall__placard-museum">{bay ? bay.name : "Lối ra"}</p>
            <h2>{stop.name}</h2>
            <p className="sota-hall__placard-facts">
              {stop.year}
              <span>{stop.place}</span>
            </p>
            <p>{stop.text}</p>
            <p className="sota-hall__placard-links">
              {bay ? (
                <>
                  <Link
                    href={stop.model ? `${bay.tour}#${stop.model}` : bay.tour}
                    className="sota-link"
                  >
                    {stop.model ? "Xoay hiện vật này 3D" : "Vào phòng hiện vật 3D"}{" "}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link href={bay.detail} className="sota-link">
                    Trang bảo tàng
                  </Link>
                </>
              ) : (
                <Link href="/cua-hang" className="sota-link">
                  Ghé cửa hàng <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </p>
          </aside>
        )}

        {ready && (
          <footer className="sota-hall__bottom">
            <svg
              className="sota-hall__map"
              viewBox={`0 0 ${OUTER * 2} ${LENGTH}`}
              aria-hidden="true"
            >
              <rect
                x={OUTER - HALL.half}
                y="0"
                width={HALL.half * 2}
                height={LENGTH}
                className="sota-hall__map-nave"
              />
              {bays.map((room) => (
                <rect
                  key={room.slug}
                  x={room.floor.x0 + OUTER}
                  y={room.z0 - HALL.back}
                  width={HALL.bayDepth}
                  height={HALL.bayWidth}
                  fill={room.soft}
                  stroke={room.accent}
                  data-current={room.index === area}
                />
              ))}
              {stops.map((work) => {
                const { x, y } = mapPlace(
                  work.at[0] + work.normal.x * 0.7,
                  work.at[2] + work.normal.z * 0.7
                )
                return (
                  <circle
                    key={work.id}
                    cx={x}
                    cy={y}
                    r="0.42"
                    fill={bays[work.bay]?.accent ?? "#141414"}
                    data-seen={seen.includes(work.id)}
                  />
                )
              })}
              <g
                ref={walker}
                transform={walkerTransform(HALL.start.x, HALL.start.z, 0)}
                data-at={`${start.x} ${start.y}`}
              >
                <path d="M0 -1.5 L1.05 1.1 L0 0.5 L-1.05 1.1 Z" />
              </g>
            </svg>

            <div className="sota-hall__steps">
              <button type="button" className="sota-hall__tool" onClick={() => go(-1)}>
                <ArrowLeft size={18} aria-hidden="true" /> <span>Hiện vật trước</span>
              </button>
              <button
                type="button"
                className="sota-hall__tool sota-hall__next"
                onClick={() => go(1)}
              >
                <span>Hiện vật tiếp</span> <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>

            <fieldset className="sota-hall__bays" aria-label="Đi tới gian của bảo tàng">
              {bays.map((room) => (
                <button
                  key={room.slug}
                  type="button"
                  aria-pressed={room.index === area}
                  style={{ "--accent": room.accent } as CSSProperties}
                  onClick={() => walkTo(mainStop(room.index)?.id ?? "")}
                >
                  {room.name}
                </button>
              ))}
            </fieldset>

            <button
              type="button"
              className="sota-hall__walk"
              aria-label="Giữ để đi tới"
              onPointerDown={() => {
                setHelp(false)
                stage.current?.hold(1)
              }}
              onPointerUp={() => stage.current?.hold(0)}
              onPointerLeave={() => stage.current?.hold(0)}
              onPointerCancel={() => stage.current?.hold(0)}
              onContextMenu={(event) => event.preventDefault()}
            >
              <ArrowUp size={22} aria-hidden="true" />
            </button>
          </footer>
        )}
      </dialog>
    </>
  )
}
