"use client"

import Image from "next/image"
import { useMemo, useState } from "react"

type ExhibitionPlate = {
  id: string
  label: string
  museum: string
  caption: string
  galleryCode: string
  kind: "video" | "image"
  src: string
  poster?: string
}

const PLATES: ExhibitionPlate[] = [
  {
    id: "01",
    label: "Lịch sử Tự nhiên",
    museum: "National Museum of Natural History",
    caption: "Sảnh Hóa thạch Đại Trung sinh · Tiêu bản Wankel T. Rex",
    galleryCode: "NMNH · HALL 01",
    kind: "video",
    src: "/nhm/dino-loop.mp4",
    poster: "/fossil-hall.webp",
  },
  {
    id: "02",
    label: "Hàng không & Vũ trụ",
    museum: "National Air and Space Museum",
    caption: "Hành trình Chinh phục Không gian · Apollo 11 Command Module",
    galleryCode: "NASM · BAY 04",
    kind: "video",
    src: "/air-space/hkvt-loop.mp4",
    poster: "/air-space/launch-poster.webp",
  },
  {
    id: "03",
    label: "Di sản Smithsonian",
    museum: "Smithsonian Institution · National Mall",
    caption: "Sảnh Rotunda Trung tâm · Một lối vào chung cho 6 bảo tàng",
    galleryCode: "SI · MALL 06",
    kind: "image",
    src: "/museum-elephant.webp",
  },
]

const STAGE_COPY = {
  login: {
    ticker: "THẺ HỘI VIÊN TRỰC TUYẾN · SMITHSONIAN ARCHIVE",
    badge: "PATRON ACCESS",
  },
  register: {
    ticker: "KHỞI TẠO HỒ SƠ HỘI VIÊN · MIỄN PHÍ TRỌN ĐỜI",
    badge: "NEW FOLIO",
  },
  recovery: {
    ticker: "BẢO MẬT ĐỊNH DANH · KHÔI PHỤC QUYỀN TRUY CẬP",
    badge: "SECURITY DESK",
  },
}

function buildSerial(seedText: string): string {
  const clean = seedText.trim().toLowerCase()
  if (!clean) return "SOTA-26-0804"
  let hash = 2166136261
  for (let i = 0; i < clean.length; i += 1) {
    hash ^= clean.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const code = (Math.abs(hash) % 9000) + 1000
  return `SOTA-26-${code}`
}

function buildBarcodePattern(seedText: string): Array<{ id: string; x: number; width: number }> {
  const base = seedText.trim() || "SMITHSONIAN-SOTA-2026"
  const bars: Array<{ id: string; x: number; width: number }> = []
  let cursor = 0
  for (let i = 0; i < 24; i += 1) {
    const code = base.charCodeAt(i % base.length) + i * 7
    const w = (code % 3) + 1
    bars.push({ id: `bar-${i}-${code}`, x: cursor, width: w })
    cursor += w + (code % 2 === 0 ? 2 : 1.5)
  }
  return bars
}

export function AuthShowcase({
  mode,
  previewName,
  previewEmail,
}: {
  mode: "login" | "register" | "recovery"
  previewName: string
  previewEmail: string
}) {
  const [plateIndex, setPlateIndex] = useState(0)
  const plate = PLATES[plateIndex]
  const meta = STAGE_COPY[mode]

  const resolvedHolder = useMemo(() => {
    const name = previewName.trim()
    if (name) return name
    const emailPrefix = previewEmail.split("@")[0]?.trim()
    if (emailPrefix) return emailPrefix
    return "Khách tham quan Sota"
  }, [previewName, previewEmail])

  const serial = useMemo(
    () => buildSerial(`${previewName}|${previewEmail}`),
    [previewName, previewEmail]
  )

  const bars = useMemo(() => buildBarcodePattern(serial), [serial])

  return (
    <aside className="sota-auth-stage" aria-label="Trưng bày Smithsonian">
      <div className="sota-auth-stage-media" aria-hidden="true">
        {plate.kind === "video" ? (
          <video
            key={plate.src}
            autoPlay
            loop
            muted
            playsInline
            poster={plate.poster}
          >
            <source src={plate.src} type="video/mp4" />
          </video>
        ) : (
          <Image
            key={plate.src}
            src={plate.src}
            alt=""
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 52vw"
          />
        )}
      </div>
      <div className="sota-auth-stage-scrim" aria-hidden="true" />

      <div className="sota-auth-ticker">
        <span className="sota-auth-kicker">
          <span className="sota-auth-pulse" aria-hidden="true" />
          {meta.ticker}
        </span>

        <div className="sota-auth-plates" role="group" aria-label="Chọn cảnh trưng bày">
          {PLATES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={idx === plateIndex}
              onClick={() => setPlateIndex(idx)}
              className="sota-auth-plate-btn"
              title={item.label}
            >
              <span className="sota-auth-plate-num">{item.id}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sota-auth-stage-body">
        <div>
          <p className="sota-auth-stage-caption">{plate.caption}</p>
          <p className="sota-auth-stage-sub">
            {plate.galleryCode} · {plate.museum}
          </p>
        </div>

        <div className="sota-patron-card" aria-label="Bản xem trước thẻ hội viên">
          <div className="sota-patron-card-top">
            <span className="sota-patron-badge">
              <span className="sota-patron-badge-tag">{meta.badge}</span>
              SMITHSONIAN · SOTA
            </span>
            <span>NĂM 2026</span>
          </div>

          <div className="sota-patron-card-mid">
            <div className="min-w-0">
              <p className="sota-patron-holder-label">Chủ thẻ định danh</p>
              <p className="sota-patron-holder-name">{resolvedHolder}</p>
              {previewEmail.trim() && (
                <p className="sota-patron-holder-email">{previewEmail.trim()}</p>
              )}
            </div>
            <div className="sota-patron-serial">
              <p className="opacity-60">MÃ HỒ SƠ</p>
              <p className="mt-0.5 font-semibold text-white">{serial}</p>
            </div>
          </div>

          <div className="sota-patron-card-foot">
            <span>Vào cửa 6 bảo tàng · Lưu vé QR</span>
            <svg
              width="76"
              height="16"
              viewBox="0 0 82 16"
              aria-hidden="true"
              className="shrink-0 opacity-80"
            >
              {bars.map((bar) => (
                <rect
                  key={bar.id}
                  x={bar.x}
                  y={0}
                  width={bar.width}
                  height={16}
                  fill="#ffffff"
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </aside>
  )
}

