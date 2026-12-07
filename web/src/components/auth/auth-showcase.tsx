"use client"

import Image from "next/image"
import { useMemo, useState, type PointerEvent } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion"
import { buildBarcodePattern, buildPatronSerial } from "@/lib/auth-errors"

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
  const reduceMotion = useReducedMotion()
  const plate = PLATES[plateIndex]
  const meta = STAGE_COPY[mode]

  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 180, damping: 24 })
  const sy = useSpring(py, { stiffness: 180, damping: 24 })

  const rotateX = useTransform(sy, [0, 1], [6, -6])
  const rotateY = useTransform(sx, [0, 1], [-7, 7])
  const glareX = useTransform(sx, [0, 1], ["-25%", "25%"])
  const glareY = useTransform(sy, [0, 1], ["-25%", "25%"])

  function handleCardMove(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    px.set((event.clientX - rect.left) / rect.width)
    py.set((event.clientY - rect.top) / rect.height)
  }

  function handleCardLeave() {
    px.set(0.5)
    py.set(0.5)
  }

  const hasInput = Boolean(previewName.trim() || previewEmail.trim())

  const resolvedHolder = useMemo(() => {
    const name = previewName.trim()
    if (name) return name
    const emailPrefix = previewEmail.split("@")[0]?.trim()
    if (emailPrefix) return emailPrefix
    return "Khách tham quan Sota"
  }, [previewName, previewEmail])

  const serial = useMemo(
    () => buildPatronSerial(`${previewName}|${previewEmail}`),
    [previewName, previewEmail]
  )

  const bars = useMemo(() => buildBarcodePattern(serial), [serial])

  return (
    <aside className="sota-auth-stage" aria-label="Trưng bày Smithsonian">
      <AnimatePresence mode="wait">
        <motion.div
          key={plate.src}
          className="sota-auth-stage-media"
          aria-hidden="true"
          initial={reduceMotion ? false : { opacity: 0.35 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0.25 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          {plate.kind === "video" ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              poster={plate.poster}
            >
              <source src={plate.src} type="video/mp4" />
            </video>
          ) : (
            <Image
              src={plate.src}
              alt=""
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 52vw"
            />
          )}
        </motion.div>
      </AnimatePresence>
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
        <AnimatePresence mode="wait">
          <motion.div
            key={plate.id}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="sota-auth-stage-caption">{plate.caption}</p>
            <p className="sota-auth-stage-sub">
              {plate.galleryCode} · {plate.museum}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="sota-patron-perspective">
          <motion.div
            className="sota-patron-card"
            aria-label="Bản xem trước thẻ hội viên"
            onPointerMove={handleCardMove}
            onPointerLeave={handleCardLeave}
            style={reduceMotion ? undefined : { rotateX, rotateY }}
          >
            {!reduceMotion && (
              <motion.div
                aria-hidden="true"
                className="sota-patron-glare"
                style={{ x: glareX, y: glareY }}
              />
            )}

            <div className="sota-patron-card-top">
              <span className="sota-patron-badge">
                <span className="sota-patron-badge-tag">{meta.badge}</span>
                SMITHSONIAN · SOTA
              </span>
              <span className={hasInput ? "text-emerald-400" : "opacity-65"}>
                {hasInput ? "HỒ SƠ SẴN SÀNG" : "CHỜ NHẬP THÔNG TIN"}
              </span>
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
          </motion.div>
        </div>
      </div>
    </aside>
  )
}
