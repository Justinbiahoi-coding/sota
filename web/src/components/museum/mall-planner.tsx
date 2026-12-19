"use client"

import { type DayPlan, MAX_STOPS, museumPlaces, planDay, toMinutes, toTime } from "@/lib/day-plan"
import { museumAccents } from "@/lib/discovery"
import { type MuseumVisit, museumPhotographs, museumVisits } from "@/lib/museum-visit"
import { ArrowRight, Check, Copy, Footprints } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { type CSSProperties, useState } from "react"
import "./mall-planner.css"

type Slug = MuseumVisit["slug"]

const shortNames: Record<Slug, string[]> = {
  "lich-su-tu-nhien": ["Lịch sử", "Tự nhiên"],
  "hang-khong-vu-tru": ["Hàng không", "và Vũ trụ"],
  "lich-su-hoa-ky": ["Lịch sử", "Hoa Kỳ"],
  "phong-tranh-chan-dung": ["Phòng tranh", "Chân dung"],
  hirshhorn: ["Hirshhorn"],
  "nghe-thuat-chau-a": ["Nghệ thuật", "châu Á"],
}

/** Each building is drawn with a simple footprint of its own. */
const footprints: Record<Slug, string> = {
  "lich-su-tu-nhien": "M-30-11H-9V-16H9V-11H30V11H9V16H-9V11H-30Z",
  "hang-khong-vu-tru": "M-34-9H34V9H22V13H12V9H-12V13H-22V9H-34Z",
  "lich-su-hoa-ky": "M-30-12H30V12H-30Z",
  "phong-tranh-chan-dung": "M-20-17H20V17H-20ZM-9-7V7H9V-7Z",
  hirshhorn: "M0-13a13 13 0 1 0 .01 0ZM0-6a6 6 0 1 1-.01 0Z",
  "nghe-thuat-chau-a": "M-22-10H0V10H-22ZM5-6H23V10H5Z",
}

const metros = [
  { name: "Federal Triangle", at: [38.8934, -77.0283] },
  { name: "Smithsonian", at: [38.8887, -77.0283] },
  { name: "L’Enfant Plaza", at: [38.8855, -77.022] },
  { name: "Gallery Place", at: [38.8984, -77.0215] },
] as const

const SCALE = 350

function place([latitude, longitude]: readonly [number, number]) {
  return {
    x: Math.round((longitude + 77.0368) * 86.6 * SCALE),
    y: Math.round((38.8999 - latitude) * 111 * SCALE),
  }
}

function street(from: [number, number], to: [number, number]) {
  const [a, b] = [place(from), place(to)]
  return `M${a.x} ${a.y}L${b.x} ${b.y}`
}

const WIDTH = 850
const HEIGHT = 600
const streets = [
  street([38.892, -77.0368], [38.892, -77.0088]),
  street([38.8876, -77.0368], [38.8876, -77.0088]),
  street([38.8999, -77.032], [38.8855, -77.032]),
  street([38.8999, -77.0281], [38.8845, -77.0281]),
  street([38.8999, -77.0221], [38.8845, -77.0221]),
  street([38.8971, -77.0345], [38.8971, -77.0105]),
  street([38.8905, -77.0115], [38.8962, -77.0325]),
]
const lawn = { from: place([38.8905, -77.0318]), to: place([38.8891, -77.0135]) }

function describe(plan: DayPlan) {
  return plan.stops
    .map((stop) =>
      stop.kind === "lunch"
        ? `${toTime(stop.arrive)}–${toTime(stop.leave)} Ăn trưa`
        : `${toTime(stop.arrive)}–${toTime(stop.leave)} ${museumVisits.find(({ slug }) => slug === stop.slug)?.name}`
    )
    .join("\n")
}

export function MallPlanner() {
  const [chosen, setChosen] = useState<Slug[]>(["lich-su-tu-nhien", "hang-khong-vu-tru"])
  const [start, setStart] = useState("10:00")
  const [minutes, setMinutes] = useState(90)
  const [date, setDate] = useState("")
  const [copied, setCopied] = useState(false)
  const plan = planDay(chosen, { start: toMinutes(start), minutes, date })
  const order = plan?.stops.flatMap((stop) => (stop.kind === "museum" ? [stop.slug] : [])) ?? []
  const totalWalk =
    plan?.stops.reduce((sum, stop) => (stop.kind === "museum" ? sum + stop.walk : sum), 0) ?? 0
  const path = order.map((slug) => place(museumPlaces[slug]))
  const christmas = date.endsWith("-12-25")
  const timed = museumVisits.find((museum) => "timedEntry" in museum && order.includes(museum.slug))

  function toggle(slug: Slug) {
    setCopied(false)
    setChosen(chosen.includes(slug) ? chosen.filter((item) => item !== slug) : [...chosen, slug])
  }

  return (
    <section
      className="sota-editorial-section gallery-wrap sota-planner"
      id="mot-ngay"
      aria-labelledby="planner-title"
    >
      <div className="sota-section-heading">
        <h2 id="planner-title">Một ngày trên National Mall</h2>
      </div>
      <p className="sota-planner__lead">
        Chọn tối đa {MAX_STOPS} bảo tàng. Sota sắp thứ tự theo giờ mở cửa và quãng đi bộ ngắn nhất.
      </p>

      <div className="sota-planner__layout" data-reveal>
        <div className="sota-planner__map-col">
          <figure className="sota-planner__map">
            <div className="sota-planner__map-bar">
              <span>National Mall · Washington, D.C.</span>
              <span>M: Ga Metro · Số đỏ: Thứ tự ghé</span>
            </div>
            <div className="sota-planner__frame">
              <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="group"
                aria-label="Bản đồ sáu bảo tàng quanh National Mall"
              >
                {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: decorative map layers have no focusable children */}
                <g aria-hidden="true">
                  <path className="sota-map__streets" d={streets.join("")} />
                  <rect
                    className="sota-map__lawn"
                    x={lawn.from.x}
                    y={lawn.from.y}
                    width={lawn.to.x - lawn.from.x}
                    height={lawn.to.y - lawn.from.y}
                  />
                  <text
                    className="sota-map__lawn-name"
                    x={(lawn.from.x + lawn.to.x) / 2 + 90}
                    y={(lawn.from.y + lawn.to.y) / 2 + 6}
                    textAnchor="middle"
                  >
                    National Mall
                  </text>
                  <g
                    className="sota-map__landmark"
                    transform={`translate(${place([38.8895, -77.0353]).x} ${place([38.8895, -77.0353]).y})`}
                  >
                    <path d="M-5 16-3-24 0-31 3-24 5 16Z" />
                    <text x="-22" y="36">
                      Đài Washington
                    </text>
                  </g>
                  <g
                    className="sota-map__landmark"
                    transform={`translate(${place([38.8898, -77.0098]).x} ${place([38.8898, -77.0098]).y})`}
                  >
                    <path d="M-24 14V2h14C-10-8-6-13 0-14c6 1 10 6 10 16h14v12ZM0-14v-8" />
                    <text x="22" y="36" textAnchor="end">
                      Điện Capitol
                    </text>
                  </g>
                  <text className="sota-map__street-name" x="640" y={place([38.892, 0]).y - 8}>
                    Constitution Ave.
                  </text>
                  <text className="sota-map__street-name" x="640" y={place([38.8876, 0]).y + 18}>
                    Independence Ave.
                  </text>
                  {metros.map(({ name, at }) => {
                    const { x, y } = place(at)
                    return (
                      <g key={name} className="sota-map__metro" transform={`translate(${x} ${y})`}>
                        <circle r="10" />
                        <text y="4.500" textAnchor="middle">
                          M
                        </text>
                        <text className="sota-map__metro-name" x="15" y="4.500">
                          {name}
                        </text>
                      </g>
                    )
                  })}
                  {path.length > 1 && (
                    <polyline
                      key={order.join()}
                      className="sota-map__route"
                      pathLength={1}
                      points={path.map(({ x, y }) => `${x},${y}`).join(" ")}
                    />
                  )}
                </g>
                {museumVisits.map((museum) => {
                  const { x, y } = place(museumPlaces[museum.slug])
                  const stop = order.indexOf(museum.slug)
                  return (
                    <a
                      key={museum.slug}
                      href={museum.detail}
                      className="sota-map__museum"
                      data-chosen={stop >= 0 ? "" : undefined}
                      aria-label={museum.name + (stop >= 0 ? `, điểm số ${stop + 1}` : "")}
                    >
                      <g transform={`translate(${x} ${y})`}>
                        <rect className="sota-map__target" x="-46" y="-26" width="92" height="84" />
                        <path fillRule="evenodd" d={footprints[museum.slug]} />
                        {shortNames[museum.slug].map((line, index) => (
                          <text
                            key={line}
                            y={(museum.slug === "hirshhorn" ? -20 : 34) + index * 17}
                            textAnchor="middle"
                          >
                            {line}
                          </text>
                        ))}
                        {stop >= 0 && (
                          <g className="sota-map__number">
                            <circle cx="24" cy="-17" r="13" />
                            <text x="24" y="-12" textAnchor="middle">
                              {stop + 1}
                            </text>
                          </g>
                        )}
                      </g>
                    </a>
                  )
                })}
              </svg>
            </div>
            <figcaption>Vị trí tương đối. Chọn một tòa nhà để mở trang bảo tàng.</figcaption>
          </figure>

          <div className="sota-planner__preview" aria-label="Các điểm đã chọn">
            {order.length > 0 ? (
              <ul>
                {order.map((slug, index) => {
                  const museum = museumVisits.find((item) => item.slug === slug)!
                  const photo = museumPhotographs[slug]
                  return (
                    <li
                      key={slug}
                      style={{ "--accent": museumAccents[slug].accent } as CSSProperties}
                    >
                      <Link href={museum.detail}>
                        <span className="sota-planner__preview-thumb">
                          <Image src={photo.src} alt={photo.alt} fill sizes="84px" />
                          <span className="sota-planner__preview-num">{index + 1}</span>
                        </span>
                        <span className="sota-planner__preview-copy">
                          <strong>{museum.name}</strong>
                          <span>{museum.hours}</span>
                          <span className="sota-planner__preview-entry">
                            {"timedEntry" in museum && museum.timedEntry
                              ? "Cần vé theo giờ"
                              : "Miễn phí"}
                          </span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="sota-planner__preview-tip">
                Chọn 1–4 bảo tàng ở cột bên để Sota tự sắp lộ trình đi bộ ngắn nhất và hiện ảnh từng
                điểm dừng.
              </p>
            )}
          </div>
        </div>

        <div className="sota-planner__side">
          <fieldset className="sota-planner__museums">
            <legend>Bạn muốn ghé đâu?</legend>
            {museumVisits.map(({ slug, name }) => (
              <label key={slug}>
                <input
                  type="checkbox"
                  checked={chosen.includes(slug)}
                  disabled={!chosen.includes(slug) && chosen.length >= MAX_STOPS}
                  onChange={() => toggle(slug)}
                />
                <span
                  className="sota-planner__dot"
                  aria-hidden="true"
                  style={{ background: museumAccents[slug].accent }}
                />
                <span>{name}</span>
              </label>
            ))}
          </fieldset>
          <div className="sota-planner__options">
            <label>
              Ngày đi
              <input
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value)
                  setCopied(false)
                }}
              />
            </label>
            <label>
              Bắt đầu
              <select
                value={start}
                onChange={(event) => {
                  setStart(event.target.value)
                  setCopied(false)
                }}
              >
                {["10:00", "10:30", "11:00", "12:00", "13:00", "14:00"].map((time) => (
                  <option key={time}>{time}</option>
                ))}
              </select>
            </label>
            <label>
              Mỗi bảo tàng
              <select
                value={minutes}
                onChange={(event) => {
                  setMinutes(Number(event.target.value))
                  setCopied(false)
                }}
              >
                <option value={60}>60 phút</option>
                <option value={90}>90 phút</option>
                <option value={120}>120 phút</option>
              </select>
            </label>
          </div>
        </div>

        <div className="sota-planner__plan" aria-live="polite">
          {christmas ? (
            <p className="sota-planner__warning">
              Các bảo tàng đóng cửa ngày 25.12. Hãy chọn ngày khác.
            </p>
          ) : plan ? (
            <>
              <div className="sota-planner__plan-head">
                <h3>
                  {order.length} bảo tàng, xong lúc {toTime(plan.end)}
                </h3>
                {totalWalk > 0 && (
                  <span className="sota-planner__walk-chip">
                    <Footprints size={14} aria-hidden="true" />
                    Tổng đi bộ ~{totalWalk} phút
                  </span>
                )}
              </div>
              <ol>
                {plan.stops.map((stop) => {
                  if (stop.kind === "lunch")
                    return (
                      <li key="lunch" data-kind="lunch">
                        <span>{toTime(stop.arrive)}</span>
                        <div>
                          <strong>Ăn trưa</strong>
                          <p>Nghỉ {stop.leave - stop.arrive} phút trước điểm tiếp theo.</p>
                        </div>
                      </li>
                    )
                  const museum = museumVisits.find(({ slug }) => slug === stop.slug)!
                  return (
                    <li key={stop.slug}>
                      <span>{toTime(stop.arrive)}</span>
                      <div>
                        <Link href={`${museum.detail}#cam-nang`}>{museum.name}</Link>
                        <p>
                          {stop.walk > 0 && `Đi bộ khoảng ${stop.walk} phút. `}
                          {stop.wait > 0 && `Chờ mở cửa ${stop.wait} phút. `}Ở lại đến{" "}
                          {toTime(stop.leave)}.
                        </p>
                        {plan.late.includes(stop.slug) && (
                          <p className="sota-planner__warning">
                            Không kịp trước giờ đóng cửa. Bớt một điểm hoặc rút ngắn thời gian.
                          </p>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
              <div className="sota-planner__actions">
                {timed && (
                  <Link href={`/dat-ve?museum=${timed.slug}`} className="gallery-action">
                    Đặt vé {timed.name} <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                )}
                <button
                  type="button"
                  className="gallery-action gallery-action-muted"
                  onClick={() => {
                    navigator.clipboard
                      ?.writeText(describe(plan))
                      .then(() => setCopied(true))
                      .catch(() => setCopied(false))
                  }}
                >
                  {copied ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}{" "}
                  {copied ? "Đã chép lịch trình" : "Chép lịch trình"}
                </button>
              </div>
            </>
          ) : (
            <p>Chọn ít nhất một bảo tàng để bắt đầu.</p>
          )}
        </div>
      </div>
    </section>
  )
}
