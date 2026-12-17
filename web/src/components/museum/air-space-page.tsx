"use client"

import "./air-space-page.css"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type * as ThreeTypes from "three"
import { FloralCanvas } from "./floral-canvas"

// ── Globe textures (12 bright aerospace images — 1 per card, cycling) ────────
const GLOBE_IMAGES = [
  "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?w=800&q=80",
  "https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800&q=80",
  "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800&q=80",
  "https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80",
  "https://images.unsplash.com/photo-1540962351504-03099e0a754b?w=800&q=80",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
  "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=800&q=80",
  "https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?w=800&q=80",
  "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=800&q=80",
  "https://images.unsplash.com/photo-1465447142348-e9952c393450?w=800&q=80",
  "https://images.unsplash.com/photo-1484589065579-248aad0d8b13?w=800&q=80",
  "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=800&q=80",
  // batch 2 — more aerospace variety
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
  "https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=800&q=80",
  "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=800&q=80",
  "https://images.unsplash.com/photo-1569230919100-d3fd5e1132f4?w=800&q=80",
  "https://images.unsplash.com/photo-1612892483236-52d32a0e0ac1?w=800&q=80",
  "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=800&q=80",
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80",
  "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?w=800&q=80",
  "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=800&q=80",
  "https://images.unsplash.com/photo-1555374018-13a8994ab246?w=800&q=80",
  "https://images.unsplash.com/photo-1608178398319-48f814d0750c?w=800&q=80",
  "https://images.unsplash.com/photo-1636819488537-a9b1ffb315ce?w=800&q=80",
]

// ── Data ──────────────────────────────────────────────────────────────────────
type Era = "pioneer" | "space-race" | "modern"

interface Trait {
  icon: "ruler" | "speed" | "weight" | "globe" | "calendar"
  label: string
  value: string
}
interface ASArtifact {
  id: string
  name: string
  nameVi: string
  manufacturer: string
  era: Era
  eraLabel: string
  category: string
  sketchfabUid: string
  image: string
  tags: string[]
  description: string
  traits: Trait[]
  origin: string
  caption: string
  featured: { title: string; text: string }
}

const ERA_LABELS: Record<Era, { vi: string; en: string }> = {
  pioneer: { vi: "Tiên phong", en: "Pioneer Era" },
  "space-race": { vi: "Cuộc đua Vũ trụ", en: "Space Race" },
  modern: { vi: "Hiện đại", en: "Modern Era" },
}

const CATEGORIES = [
  { id: "all", label: "Tất cả", icon: "grid" },
  { id: "may-bay", label: "Máy bay", icon: "plane" },
  { id: "tau-vu-tru", label: "Tàu vũ trụ", icon: "rocket" },
]

const artifacts: ASArtifact[] = [
  {
    id: "wright-flyer",
    name: "1903 Wright Flyer",
    nameVi: "Máy bay Wright Flyer",
    manufacturer: "WRIGHT BROTHERS",
    era: "pioneer",
    eraLabel: "17/12/1903",
    category: "may-bay",
    sketchfabUid: "c91467735c6743af872e65107a79beda",
    image: "https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80",
    tags: ["Chuyến bay đầu tiên", "Kitty Hawk", "Tiên phong"],
    description:
      "Chiếc máy bay đầu tiên trên thế giới do Orville và Wilbur Wright chế tạo. Chuyến bay lịch sử kéo dài 12 giây tại Kitty Hawk, Bắc Carolina, 17/12/1903, mở ra kỷ nguyên hàng không nhân loại.",
    traits: [
      { icon: "ruler", label: "Sải cánh", value: "12,3 m" },
      { icon: "speed", label: "Tốc độ", value: "48 km/h" },
      { icon: "weight", label: "Khối lượng", value: "274 kg" },
      { icon: "calendar", label: "Năm chế tạo", value: "1903" },
    ],
    origin: "Boeing Milestones of Flight Hall, Tầng 1",
    caption: "Chuyến bay lịch sử 12 giây — Kitty Hawk, 1903",
    featured: {
      title: "12 giây thay đổi lịch sử",
      text: "Lần đầu tiên con người bay bằng máy bay có động cơ.",
    },
  },
  {
    id: "bell-x1",
    name: "Bell X-1",
    nameVi: "Máy bay thực nghiệm Bell X-1",
    manufacturer: "BELL AIRCRAFT CORP.",
    era: "modern",
    eraLabel: "14/10/1947",
    category: "may-bay",
    sketchfabUid: "b839bb5db3bf4a2d85494c62d956cde6",
    image: "https://images.unsplash.com/photo-1540962351504-03099e0a754b?w=800&q=80",
    tags: ["Vượt âm thanh", "Chuck Yeager", "Thực nghiệm"],
    description:
      "Chiếc máy bay có người lái đầu tiên vượt tốc độ âm thanh. Phi công Chuck Yeager lái X-1 đạt Mach 1.06 (1.126 km/h) ngày 14/10/1947 ở độ cao 13.000 m trên sa mạc Mojave.",
    traits: [
      { icon: "speed", label: "Tốc độ tối đa", value: "Mach 1.45" },
      { icon: "ruler", label: "Sải cánh", value: "8,5 m" },
      { icon: "weight", label: "Khối lượng", value: "3.175 kg" },
      { icon: "calendar", label: "Năm chế tạo", value: "1945" },
    ],
    origin: "Boeing Milestones of Flight Hall, Tầng 1",
    caption: "Mach 1.06 — sa mạc Mojave, 14/10/1947",
    featured: {
      title: "Người đầu tiên vượt tường âm thanh",
      text: "Chuck Yeager và X-1 phá vỡ rào cản tưởng như bất khả xâm phạm.",
    },
  },
  {
    id: "apollo11-cm",
    name: "Apollo 11 Command Module",
    nameVi: "Module Chỉ huy Apollo 11",
    manufacturer: "NORTH AMERICAN ROCKWELL",
    era: "space-race",
    eraLabel: "7/1969",
    category: "tau-vu-tru",
    sketchfabUid: "372bb6781922471cada4e0a9bd5c61fb",
    image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800&q=80",
    tags: ["Apollo 11", "Mặt Trăng", "1969"],
    description:
      'Khoang chỉ huy "Columbia" đưa Armstrong, Aldrin và Collins đến Mặt Trăng và trở về an toàn tháng 7/1969. Bề mặt vẫn còn in dấu nhiệt khi tái nhập khí quyển ở tốc độ 40.000 km/h.',
    traits: [
      { icon: "ruler", label: "Đường kính", value: "3,9 m" },
      { icon: "weight", label: "Khối lượng", value: "5.809 kg" },
      { icon: "speed", label: "Tốc độ tái nhập", value: "40.000 km/h" },
      { icon: "calendar", label: "Nhiệm vụ", value: "16–24/7/1969" },
    ],
    origin: "Boeing Milestones of Flight Hall, Tầng 1",
    caption: 'Module "Columbia" — nhiệm vụ Apollo 11, tháng 7/1969',
    featured: {
      title: "Chuyến đi lịch sử tới Mặt Trăng",
      text: "Khoang chỉ huy đưa 3 phi hành gia trở về sau khi đặt chân lên Mặt Trăng lần đầu.",
    },
  },
  {
    id: "shuttle-discovery",
    name: "Space Shuttle Discovery",
    nameVi: "Tàu con thoi Discovery",
    manufacturer: "ROCKWELL INTERNATIONAL",
    era: "modern",
    eraLabel: "1984–2011",
    category: "tau-vu-tru",
    sketchfabUid: "5f7176a2ae284d6b99fc970c9d265c04",
    image: "https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800&q=80",
    tags: ["Space Shuttle", "ISS", "Hubble"],
    description:
      "Discovery thực hiện 39 nhiệm vụ trong 27 năm phục vụ — nhiều nhất trong chương trình Shuttle. Nó triển khai kính thiên văn Hubble và vận chuyển hàng hóa lên Trạm Vũ trụ Quốc tế.",
    traits: [
      { icon: "ruler", label: "Chiều dài", value: "37,2 m" },
      { icon: "weight", label: "Khối lượng", value: "78.000 kg" },
      { icon: "speed", label: "Tốc độ quỹ đạo", value: "27.870 km/h" },
      { icon: "calendar", label: "Nhiệm vụ", value: "39 chuyến bay" },
    ],
    origin: "James S. McDonnell Space Hangar, Udvar-Hazy Center",
    caption: "39 nhiệm vụ — 1984 đến 2011",
    featured: {
      title: "Người khổng lồ của chương trình Shuttle",
      text: "Tàu bay nhiều nhất, từng triển khai kính thiên văn Hubble.",
    },
  },
  {
    id: "apollo11-hatch",
    name: "Apollo 11 CM Hatch",
    nameVi: "Cửa thoát hiểm Apollo 11",
    manufacturer: "NORTH AMERICAN ROCKWELL",
    era: "space-race",
    eraLabel: "1969",
    category: "tau-vu-tru",
    sketchfabUid: "2ca7ae8bcc7e481684d532bf33ae0708",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
    tags: ["Apollo 11", "Cửa thoát hiểm", "Chi tiết kỹ thuật"],
    description:
      "Cửa thoát hiểm chính (Unified Hatch) của Module Chỉ huy Apollo 11. Thiết kế này được cải tiến sau thảm kịch Apollo 1 — có thể mở từ bên trong chỉ trong 10 giây để đảm bảo thoát hiểm khẩn cấp.",
    traits: [
      { icon: "ruler", label: "Đường kính", value: "91,4 cm" },
      { icon: "weight", label: "Khối lượng", value: "~34 kg" },
      { icon: "globe", label: "Vật liệu", value: "Titan & thép" },
      { icon: "calendar", label: "Thiết kế", value: "Sau Apollo 1 (1967)" },
    ],
    origin: "Apollo to the Moon Gallery",
    caption: "Cửa thoát hiểm cải tiến sau bài học từ thảm kịch Apollo 1",
    featured: {
      title: "Bài học từ bi kịch",
      text: "Mỗi chi tiết nhỏ trên tàu vũ trụ đều là kết quả của những bài học đắt giá.",
    },
  },
]

// ── SVG Icons ─────────────────────────────────────────────────────────────────
function Icon({ id, size = 20 }: { id: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {id === "grid" && (
        <>
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </>
      )}
      {id === "plane" && (
        <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21 4 19 4s-2 1-3.5 2.5L9 10 2.8 8.2l-.6.6L7 12l-2 2-3-1-.6.6 3.5 2.5L7 19.5 7.6 20l-1-3 2-2 3.8 5.4.6-.6z" />
      )}
      {id === "rocket" && (
        <>
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
          <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
          <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
          <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
        </>
      )}
      {id === "expand" && <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />}
      {id === "compress" && <path d="M9 9V3M9 9H3M15 9V3M15 9h6M9 15v6M9 15H3M15 15v6M15 15h6" />}
      {id === "moon" && <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />}
      {id === "sun" && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </>
      )}
      {id === "pin" && <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />}
      {id === "ruler" && <path d="M2 12.5h20M6 8v9M10 10v5M14 10v5M18 8v9" />}
      {id === "speed" && (
        <>
          <path d="M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0" />
          <path d="M4.9 4.9A9 9 0 0 0 3 12M19.1 4.9A9 9 0 0 1 21 12M15.5 8.5l-3.5 3.5" />
        </>
      )}
      {id === "weight" && (
        <>
          <path d="M12 3a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
          <path d="M5 21h14l-2-10H7L5 21z" />
        </>
      )}
      {id === "globe" && (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10A15.3 15.3 0 0 1 12 22 15.3 15.3 0 0 1 8 12 15.3 15.3 0 0 1 12 2z" />
        </>
      )}
      {id === "calendar" && (
        <>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </>
      )}
      {id === "chevron-right" && <path d="M9 18l6-6-6-6" />}
    </svg>
  )
}

// ── Sketchfab Viewer ──────────────────────────────────────────────────────────
function SketchfabStage({
  uid,
  theme,
  loading,
}: { uid: string; theme: "day" | "night"; loading: boolean }) {
  const src = `https://sketchfab.com/models/${uid}/embed?autostart=1&preload=1&ui_infos=0&ui_watermark=0&ui_ar=0&ui_theme=${theme === "night" ? "dark" : "default"}`
  return (
    <div className="asa-iframe-wrap" aria-busy={loading}>
      {loading && (
        <div className="asa-loader" aria-label="Đang tải mô hình 3D…">
          <span className="asa-loader__ring" />
          <span className="asa-loader__text">Khởi tạo mô hình…</span>
        </div>
      )}
      <iframe
        key={uid}
        src={src}
        title="Mô hình 3D tương tác"
        allow="autoplay; fullscreen; xr-spatial-tracking"
        className="asa-iframe"
        style={{ opacity: loading ? 0 : 1 }}
      />
    </div>
  )
}

// ── Detail Panel ──────────────────────────────────────────────────────────────
function DetailPanel({ artifact: a }: { artifact: ASArtifact }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const children = Array.from(el.children) as HTMLElement[]
    children.forEach((c, i) => {
      c.style.opacity = "0"
      c.style.transform = "translateY(10px)"
      const tid = setTimeout(() => {
        c.style.transition =
          "opacity .5s cubic-bezier(.22,.8,.24,1), transform .5s cubic-bezier(.22,.8,.24,1)"
        c.style.opacity = "1"
        c.style.transform = ""
      }, i * 40)
      return () => clearTimeout(tid)
    })
  }, [a.id])

  return (
    <article ref={ref} className="asa-detail" aria-live="polite">
      <p className="asa-detail__eyebrow">{a.manufacturer}</p>
      <h1 className="asa-detail__name">{a.name}</h1>
      <div className="asa-detail__tags">
        {a.tags.map((t) => (
          <span key={t} className="asa-chip">
            {t}
          </span>
        ))}
        <span className="asa-era-pill" data-era={a.era}>
          {ERA_LABELS[a.era].vi}
        </span>
      </div>
      <p className="asa-detail__desc">{a.description}</p>

      <h2 className="asa-detail__h2">Thông số kỹ thuật</h2>
      <div className="asa-traits">
        {a.traits.map((tr) => (
          <div key={tr.label} className="asa-trait">
            <Icon id={tr.icon} size={18} />
            <span className="asa-trait__label">{tr.label}</span>
            <span className="asa-trait__val">{tr.value}</span>
          </div>
        ))}
      </div>

      <h2 className="asa-detail__h2">Vị trí trưng bày</h2>
      <div className="asa-origin">
        <Icon id="pin" size={18} />
        <span>{a.origin}</span>
      </div>
    </article>
  )
}

// ── ASA Title with floral effect ─────────────────────────────────────────────
const ASA_LINE1 = "Bảo tàng".split("")
const ASA_LINE2 = "Hàng không & Vũ trụ".split("")

function TitleLine({ chars, delay }: { chars: string[]; delay: number }) {
  return (
    <div className="whitespace-nowrap">
      {chars.map((ch, i) => (
        <motion.span
          key={i}
          className={`inline-block${ch !== " " ? " flor-letter" : ""}`}
          variants={{
            initial: { opacity: 0, y: "0.08em" },
            animate: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.2, ease: "easeOut", delay: delay + i * 0.06 },
            },
          }}
        >
          {ch === " " ? " " : ch}
        </motion.span>
      ))}
    </div>
  )
}

function ASATitle() {
  const h1Ref = useRef<HTMLHeadingElement>(null)
  return (
    <>
      <motion.h1
        ref={h1Ref}
        className="asa-hero-h1 relative z-[1] select-none"
        initial="initial"
        animate="animate"
        variants={{ animate: { transition: { staggerChildren: 0 } } }}
      >
        <TitleLine chars={ASA_LINE1} delay={0.05} />
        <div className="asa-title-gap" />
        <TitleLine chars={ASA_LINE2} delay={0.35} />
      </motion.h1>
      <FloralCanvas titleRef={h1Ref} />
    </>
  )
}

// ── Globe Hero ────────────────────────────────────────────────────────────────
function GlobeHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrapper = wrapperRef.current
    if (!canvas || !wrapper) return

    let cancelled = false

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    void import("three").then((THREE: any) => {
      if (cancelled) return
      const canvas = canvasRef.current!
      const wrapper = wrapperRef.current!

      // ── Renderer ──────────────────────────────────────────────────────────
      let renderer: ThreeTypes.WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.outputColorSpace = THREE.LinearSRGBColorSpace
      } catch {
        document.documentElement.classList.add("no-asa-webgl")
        return
      }

      const scene = new THREE.Scene()
      // Camera: z=3.7, FOV = 2×asin(1/3.7)×(180/π)×1.015 ≈ 31.8° → sphere fills canvas exactly
      const fov = 2 * Math.asin(1 / 3.7) * (180 / Math.PI) * 1.015
      const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 50)
      camera.position.set(0, 0, 3.7)

      const sphereGroup = new THREE.Group()
      sphereGroup.rotation.x = 0.2
      sphereGroup.rotation.y = -0.6
      scene.add(sphereGroup)

      // ── Shaders ───────────────────────────────────────────────────────────
      // Vertex: pass UV + view-space facing factor for rim fade
      const vert = `
        varying vec2 vUv;
        varying float vFacing;
        void main() {
          vUv = uv;
          vec3 vn = normalize(normalMatrix * normal);
          vFacing = clamp(vn.z, 0.0, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`

      // Fragment: rounded corners + rim fade toward bg color #c7cdd6
      const frag = `
        uniform sampler2D uTex;
        uniform vec4 uRect;
        uniform float uAsp;
        uniform float uOp;
        varying vec2 vUv;
        varying float vFacing;
        float sdb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+vec2(r);return min(max(d.x,d.y),0.0)+length(max(d,0.0))-r;}
        void main(){
          vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y-.5);
          float d=sdb(p,vec2(uAsp*.5,.5),.085);
          float fw=fwidth(d);
          float mask=1.0-smoothstep(-fw*1.2,fw*1.2,d);
          if(mask<.003)discard;
          vec4 col=texture2D(uTex,uRect.xy+vUv*uRect.zw);
          // Rim fade toward background #c7cdd6 = (0.780,0.804,0.839)
          vec3 bg=vec3(0.780,0.804,0.839);
          float rim=pow(1.0-vFacing,2.2)*0.62;
          col.rgb=mix(col.rgb,bg,rim);
          float a=mask*uOp;
          gl_FragColor=vec4(col.rgb*a,a);
        }`

      // ── Textures ──────────────────────────────────────────────────────────
      const N_TEX = GLOBE_IMAGES.length
      const texLoader = new THREE.TextureLoader()
      texLoader.crossOrigin = "anonymous"
      const loadedTextures: (ThreeTypes.Texture | null)[] = new Array(N_TEX).fill(null)
      let loadedCount = 0
      let introStarted = false
      let introStartTime = 0
      let introFinished = false
      const safetyTimer = setTimeout(() => {
        if (!introStarted) {
          introStarted = true
          introStartTime = performance.now()
        }
      }, 4000)

      GLOBE_IMAGES.forEach((url, i) => {
        texLoader.load(
          url,
          (tex: ThreeTypes.Texture) => {
            loadedTextures[i] = tex
            loadedCount++
            if (loadedCount === N_TEX) {
              clearTimeout(safetyTimer)
              if (!introStarted) {
                introStarted = true
                introStartTime = performance.now()
              }
            }
          },
          undefined,
          () => {
            loadedCount++
            if (loadedCount === N_TEX) {
              clearTimeout(safetyTimer)
              if (!introStarted) {
                introStarted = true
                introStartTime = performance.now()
              }
            }
          }
        )
      })

      // ── Park-Miller seeded RNG (seed 20261113) ────────────────────────────
      let rngSt = 20261113
      function rng() {
        rngSt = (rngSt * 16807) % 2147483647
        return rngSt / 2147483647
      }

      // ── Band layout: 9 bands centred on sphere ────────────────────────────
      // Heights in degrees: [11,14,17,21,24,21,17,14,11], gaps 2.1°, caps ~6.6°
      const BAND_HEIGHTS = [11, 14, 17, 21, 24, 21, 17, 14, 11]
      const GAP_DEG = 2.1
      const TOTAL_SPAN =
        BAND_HEIGHTS.reduce((a, b) => a + b, 0) + GAP_DEG * (BAND_HEIGHTS.length - 1)
      const CAP_DEG = (180 - TOTAL_SPAN) / 2 // ≈ 6.6°
      const D2R = Math.PI / 180
      const INS = 0.035 // UV inset 3.5% from each edge

      type TileData = { mesh: ThreeTypes.Mesh; texIdx: number; startDelay: number }
      const allTiles: TileData[] = []
      let tileIdx = 0

      let thetaCursor = CAP_DEG * D2R // polar angle from north pole, radians

      for (let bandIdx = 0; bandIdx < BAND_HEIGHTS.length; bandIdx++) {
        const bh = BAND_HEIGHTS[bandIdx]
        const thetaS = thetaCursor
        const thetaE = thetaS + bh * D2R
        const thetaMid = (thetaS + thetaE) * 0.5
        const sinMid = Math.sin(thetaMid)

        // Nominal tile widths in longitude degrees
        const nomGap = GAP_DEG / sinMid
        // Estimate tile count so tiles are roughly square-ish
        const avgW = (bh * 1.13) / sinMid
        const N = Math.max(3, Math.round(360 / (avgW + nomGap)))

        const nomWidths: number[] = []
        for (let i = 0; i < N; i++) nomWidths.push((bh * (0.97 + rng() * 0.06)) / sinMid)

        // Scale all widths + gaps to close ring at exactly 360°
        const totalNom = nomWidths.reduce((a, b) => a + b, 0) + N * nomGap
        const scale = 360 / totalNom
        const scaledWidths = nomWidths.map((w) => w * scale)
        const scaledGap = nomGap * scale

        let phiCursor = rng() * 2 * Math.PI // random start longitude

        for (let i = 0; i < N; i++) {
          const phiLen = scaledWidths[i] * D2R

          // Collage jitter: 45% chance shorten tile flush to top or bottom
          let ts = thetaS,
            tl = thetaE - thetaS
          if (rng() < 0.2) {
            const shorten = rng() * 0.2 * tl
            if (rng() < 0.5) {
              tl -= shorten
            } else {
              ts += shorten
              tl -= shorten
            }
          }

          const tileAsp = (phiLen * sinMid) / tl // arc_w / arc_h on sphere surface

          // SphereGeometry patch — truly curved to sphere surface
          const segPhi = Math.max(6, Math.round(scaledWidths[i] / 3))
          const segTheta = Math.max(6, Math.round(bh / 3))
          const geom = new THREE.SphereGeometry(1, segPhi, segTheta, phiCursor, phiLen, ts, tl)

          const mat = new THREE.ShaderMaterial({
            vertexShader: vert,
            fragmentShader: frag,
            uniforms: {
              uTex: { value: null },
              uRect: { value: new THREE.Vector4(INS, INS, 1 - 2 * INS, 1 - 2 * INS) },
              uAsp: { value: tileAsp },
              uOp: { value: 0 },
            },
            transparent: true,
            depthWrite: true,
            side: THREE.FrontSide,
            blending: THREE.CustomBlending,
            blendEquation: THREE.AddEquation,
            blendSrc: THREE.OneFactor,
            blendDst: THREE.OneMinusSrcAlphaFactor,
          })

          const mesh = new THREE.Mesh(geom, mat)
          sphereGroup.add(mesh)

          // Intro: bottom ring (bandIdx 8) starts first, top last
          const ringFromBottom = BAND_HEIGHTS.length - 1 - bandIdx
          const startDelay = ringFromBottom * 0.2 + (i / N) * 0.42

          allTiles.push({ mesh, texIdx: tileIdx % N_TEX, startDelay })
          tileIdx++
          phiCursor += phiLen + scaledGap * D2R
        }

        thetaCursor = thetaE + GAP_DEG * D2R
      }

      // ── Resize ────────────────────────────────────────────────────────────
      function onResize() {
        const w = wrapper.clientWidth,
          h = wrapper.clientHeight
        if (!w || !h) return
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
      }
      const ro = new ResizeObserver(onResize)
      ro.observe(wrapper)
      onResize()

      // ── Scroll coupling ───────────────────────────────────────────────────
      let spinVelocity = 0,
        lastScrollY = window.scrollY
      function onScroll() {
        const dy = window.scrollY - lastScrollY
        lastScrollY = window.scrollY
        spinVelocity = Math.max(-6, Math.min(6, spinVelocity + dy * 0.0042))
      }
      window.addEventListener("scroll", onScroll, { passive: true })

      // ── Drag ──────────────────────────────────────────────────────────────
      let isDragging = false,
        lastPX = 0,
        lastPY = 0,
        lastPT = 0,
        trackedVX = 0
      function onPointerDown(e: PointerEvent) {
        canvas.setPointerCapture(e.pointerId)
        canvas.classList.add("drag")
        isDragging = true
        lastPX = e.clientX
        lastPY = e.clientY
        lastPT = performance.now()
        spinVelocity = 0
        trackedVX = 0
      }
      function onPointerMove(e: PointerEvent) {
        if (!isDragging) return
        const now = performance.now()
        const dt2 = Math.max((now - lastPT) / 1000, 0.001)
        const dx = e.clientX - lastPX,
          dy = e.clientY - lastPY
        lastPX = e.clientX
        lastPY = e.clientY
        lastPT = now
        const f = 2.6 / wrapper.clientWidth
        sphereGroup.rotation.y += dx * f
        sphereGroup.rotation.x = Math.max(
          -0.55,
          Math.min(0.75, sphereGroup.rotation.x + dy * f * 0.8)
        )
        trackedVX = 0.6 * trackedVX + 0.4 * ((dx * f) / dt2)
      }
      function onPointerEnd(e: PointerEvent) {
        if (!isDragging) return
        isDragging = false
        canvas.classList.remove("drag")
        try {
          canvas.releasePointerCapture(e.pointerId)
        } catch {}
        spinVelocity = Math.max(-6, Math.min(6, trackedVX))
      }
      canvas.addEventListener("pointerdown", onPointerDown)
      canvas.addEventListener("pointermove", onPointerMove)
      canvas.addEventListener("pointerup", onPointerEnd)
      canvas.addEventListener("pointercancel", onPointerEnd)

      // ── Render loop ───────────────────────────────────────────────────────
      let lastFT = performance.now(),
        raf: number,
        isInView = true
      const perfObs = new IntersectionObserver(
        (e) => {
          isInView = e[0].isIntersecting
        },
        { rootMargin: "120px" }
      )
      perfObs.observe(wrapper)

      function renderFrame(now: number) {
        raf = requestAnimationFrame(renderFrame)
        const dt = Math.min((now - lastFT) / 1000, 0.1)
        lastFT = now
        if (!isInView && introFinished) return

        // Attach textures when loaded
        for (const t of allTiles) {
          const mat = t.mesh.material as ThreeTypes.ShaderMaterial
          if (!mat.uniforms.uTex.value && loadedTextures[t.texIdx])
            mat.uniforms.uTex.value = loadedTextures[t.texIdx]
        }

        // Intro animation: squash → sphere inflate + tile build-up bottom→top
        if (introStarted && !introFinished) {
          const el = (now - introStartTime) / 1000
          const p = Math.min(el / 1.1, 1)
          const pe = 1 - Math.pow(1 - p, 3)
          sphereGroup.scale.set(
            0.42 + 0.58 * pe,
            (0.42 + 0.58 * pe) * (0.22 + 0.78 * pe),
            0.42 + 0.58 * pe
          )
          sphereGroup.position.y = -(1 - pe) * 0.62
          sphereGroup.rotation.y += Math.pow(1 - pe, 2) * 2.6 * dt

          for (const t of allTiles) {
            const age = el - t.startDelay
            const mat = t.mesh.material as ThreeTypes.ShaderMaterial
            if (age <= 0) {
              mat.uniforms.uOp.value = 0
            } else if (age < 0.5) {
              mat.uniforms.uOp.value = 1 - Math.pow(1 - age / 0.5, 3)
            } else {
              mat.uniforms.uOp.value = 1
            }
          }
          if (el >= 3.0) {
            introFinished = true
            sphereGroup.scale.set(1, 1, 1)
            sphereGroup.position.y = 0
            for (const t of allTiles)
              (t.mesh.material as ThreeTypes.ShaderMaterial).uniforms.uOp.value = 1
          }
        }

        // Physics — 0.22 rad/s idle spin always active
        if (!isDragging) {
          sphereGroup.rotation.y += (spinVelocity + 0.22) * dt
          spinVelocity *= Math.exp(-2.6 * dt)
          sphereGroup.rotation.x += (0.2 - sphereGroup.rotation.x) * (1 - Math.exp(-2.2 * dt))
        }

        renderer.render(scene, camera)
      }
      raf = requestAnimationFrame(renderFrame)

      cleanupRef.current = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        perfObs.disconnect()
        window.removeEventListener("scroll", onScroll)
        canvas.removeEventListener("pointerdown", onPointerDown)
        canvas.removeEventListener("pointermove", onPointerMove)
        canvas.removeEventListener("pointerup", onPointerEnd)
        canvas.removeEventListener("pointercancel", onPointerEnd)
        clearTimeout(safetyTimer)
        for (const t of allTiles) {
          t.mesh.geometry.dispose()
          ;(t.mesh.material as ThreeTypes.ShaderMaterial).dispose()
        }
        renderer.dispose()
      }
    })

    return () => {
      cancelled = true
      cleanupRef.current?.()
      cleanupRef.current = null
    }
  }, [])

  return (
    <section className="asa-hero-section">
      {/* Globe — centered, fills most of viewport */}
      <div className="asa-globe-container">
        <div ref={wrapperRef} className="asa-globe-wrapper">
          <div className="asa-globe-fallback" aria-hidden />
          <canvas
            ref={canvasRef}
            className="asa-globe-canvas"
            role="img"
            aria-label="Quả cầu ảnh hàng không vũ trụ 3D — kéo để xoay"
          />
        </div>
      </div>

      {/* Top bar */}
      <div className="asa-hero-topbar" aria-hidden>
        <span className="asa-hero-brand">⊚ SMITHSONIAN</span>
      </div>

      {/* Upper-left heading with floral effect */}
      <div className="asa-hero-heading">
        <div className="relative">
          <ASATitle />
        </div>
        <button className="asa-hero-journey" aria-label="Khám phá hiện vật">
          <span className="asa-journey-dot" aria-hidden />
          Tham quan 3D
        </button>
      </div>

      {/* Upper-right subtitle */}
      <div className="asa-hero-right-text" aria-hidden>
        <p className="asa-hero-right-label">Lịch sử &amp; Khám phá</p>
        <p className="asa-hero-right-desc">
          Chạm vào từng hiện vật trong chuyến hành trình vũ trụ bất tận của nhân loại
        </p>
      </div>

      {/* Mid-right: exhibition list */}
      <div className="asa-hero-right-list" aria-hidden>
        {[
          { tag: "Trưng bày", name: "Wright Flyer gốc bản 1903" },
          { tag: "Hiện vật", name: "Bộ đồ phi hành Apollo 11" },
          { tag: "Triển lãm", name: "Khám phá Sao Hỏa" },
        ].map(({ tag, name }) => (
          <div key={name} className="asa-right-list-item">
            <span className="asa-right-list-tag">{tag}</span>
            <span className="asa-right-list-name">{name}</span>
          </div>
        ))}
      </div>

      {/* Mid-left stats */}
      <div className="asa-hero-stats" aria-hidden>
        {[
          { n: "1903", label: "Năm bay đầu tiên" },
          { n: "12 s", label: "Chuyến bay của Wright" },
          { n: "Apollo", label: "Đổ bộ Mặt Trăng" },
        ].map(({ n, label }) => (
          <div key={n} className="asa-stat-item">
            <span className="asa-stat-n">{n}</span>
            <span className="asa-stat-label">{label}</span>
          </div>
        ))}
      </div>

      {/* Bottom-left blurb */}
      <p className="asa-hero-para">
        Từ những chuyến bay đầu tiên đến cuộc đổ bộ Mặt Trăng, bảo tàng lưu giữ những khoảnh khắc
        biến giấc mơ bay lên trở thành hiện thực.
      </p>

      {/* Bottom-right decorative */}
      <div className="asa-hero-deco" aria-hidden>
        <span className="asa-deco-pixel">Hiện vật</span>
        <span className="asa-deco-large">
          Bạn Có Thể
          <br />
          Chạm
        </span>
      </div>
    </section>
  )
}

// ── Section data ──────────────────────────────────────────────────────────────
const ASA_CHAPTERS = [
  {
    name: "12 giây thay đổi lịch sử",
    img: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?w=600&q=80",
  },
  {
    name: "Vượt qua rào cản âm thanh",
    img: "https://images.unsplash.com/photo-1517976487492-5750f3195933?w=600&q=80",
  },
  {
    name: "Con người lên Mặt Trăng",
    img: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600&q=80",
  },
  {
    name: "Kỷ nguyên tàu con thoi",
    img: "https://images.unsplash.com/photo-1540962351504-03099e0a754b?w=600&q=80",
  },
  {
    name: "Chương trình vũ trụ hiện đại",
    img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
  },
]

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }

// ── Section 2: Explore ────────────────────────────────────────────────────────
function ExploreSection() {
  return (
    <section className="relative w-full bg-[#fcfcfc] flex flex-col pt-6 pb-6 z-20 px-8 md:px-16 overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center gap-0 mb-5 w-full">
        <motion.div
          className="md:w-[44%] flex-shrink-0 flex flex-col gap-5"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
        >
          <div className="text-[20px] md:text-[26px] font-mono tracking-[0.2em] flex items-center gap-4">
            <span className="text-gray-400">02</span>
            <span className="text-gray-900 font-bold uppercase tracking-[0.22em]">
              Vươn Tới Vì Sao
            </span>
          </div>
          <h2 className="text-[1.25rem] md:text-[1.6rem] lg:text-[1.9rem] leading-[1.45] font-medium tracking-tight text-[#111]">
            Từ chuyến bay đầu tiên 12 giây đến trạm vũ trụ quốc tế — mỗi cột mốc là một giấc mơ được
            hiện thực hóa.
          </h2>
        </motion.div>

        <motion.div
          className="hidden md:flex flex-1 items-center justify-end -mr-16"
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.3, ease: "easeOut" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1517976487492-5750f3195933?w=1200&q=85"
            alt="Máy bay phản lực"
            className="w-full max-w-[900px] object-cover rounded-lg opacity-80"
          />
        </motion.div>
      </div>

      <motion.div
        className="flex flex-wrap justify-center gap-3 md:gap-4"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        variants={{ animate: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } } }}
      >
        {["Máy bay", "Tên lửa", "Vũ trụ", "Lịch sử", "Khám phá"].map((label) => (
          <motion.button
            key={label}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 text-[11px] font-medium uppercase tracking-wider bg-white/50 backdrop-blur-sm text-gray-800 hover:border-black hover:bg-black hover:text-white transition-colors duration-300"
          >
            {label}
          </motion.button>
        ))}
      </motion.div>
    </section>
  )
}

// ── Section 3: Dark chapter viewer ───────────────────────────────────────────
function ChapterSection() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const iv = setInterval(() => setActive((p) => (p + 1) % ASA_CHAPTERS.length), 3500)
    return () => clearInterval(iv)
  }, [])

  return (
    <section className="relative w-full bg-[#0a0a0a] text-white flex flex-col z-30">
      {/* Heading */}
      <div className="px-8 md:px-16 pt-32 md:pt-48 mb-16 z-10 flex flex-col xl:flex-row justify-between gap-12">
        <h2 className="text-[1.8rem] md:text-[3rem] lg:text-[3.8rem] xl:text-[4rem] leading-[1.15] font-medium tracking-tight text-white max-w-3xl">
          Những cột mốc đã thay đổi lịch sử hàng không & vũ trụ mãi mãi.
        </h2>
        <div className="flex flex-col gap-6 xl:items-end">
          <p className="text-[9px] md:text-[10px] font-mono tracking-widest text-gray-400 uppercase leading-relaxed">
            CHÚNG TÔI KHÔNG CHỈ TRƯNG BÀY MÁY BAY
            <br />
            CHÚNG TÔI LƯU GIỮ LỊCH SỬ NHÂN LOẠI
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="/dat-ve"
              className="px-6 py-2.5 rounded-full bg-white text-black text-[10px] font-semibold tracking-widest uppercase hover:bg-gray-100 transition-colors duration-300"
            >
              Đặt vé ngay
            </a>
            <a
              href="/tham-quan/hang-khong-vu-tru"
              className="px-6 py-2.5 rounded-full border border-gray-600 text-[10px] font-mono tracking-widest uppercase text-gray-300 hover:bg-white hover:text-black hover:border-white transition-colors duration-300"
            >
              Tham quan hiện vật số
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800" />
      <div className="flex flex-col md:flex-row">
        {/* Left: chapter image */}
        <div className="relative md:w-[35%] border-b md:border-b-0 md:border-r border-gray-800 min-h-[400px] md:min-h-[500px] flex flex-col justify-between p-8">
          <div className="text-gray-500 text-xl tracking-[0.3em]">***</div>
          <div className="relative flex-1 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.img
                key={active}
                src={ASA_CHAPTERS[active].img}
                alt={ASA_CHAPTERS[active].name}
                className="absolute inset-0 w-[80%] h-[80%] m-auto object-cover mix-blend-lighten rounded"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.6 }}
              />
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono tracking-widest uppercase text-[#888]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={active}
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="inline-block"
                >
                  {String(active + 1).padStart(2, "0")}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="text-[#333] text-[10px] font-mono">/ 05</span>
          </div>
        </div>

        {/* Right: chapter list */}
        <div className="md:w-[65%] flex flex-col">
          <div className="border-b border-gray-800 p-8 flex justify-between items-center">
            <span className="text-[10px] font-mono text-gray-400 tracking-widest uppercase">
              Khám phá quá khứ. Viết tương lai.
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={active}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.3 }}
                className="text-[10px] font-mono text-gray-500 tracking-widest uppercase"
              >
                Chương {String(active + 1).padStart(2, "0")}
              </motion.span>
            </AnimatePresence>
          </div>

          {ASA_CHAPTERS.map((ch, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`flex items-center justify-between border-b border-gray-800/80 py-8 px-8 text-left transition-colors duration-300 ${
                i === active ? "text-white" : "text-[#444] hover:text-[#999]"
              }`}
            >
              <span className="text-2xl md:text-[2rem] font-medium tracking-tight">{ch.name}</span>
              {i === active && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <ArrowUpRight size={22} strokeWidth={1} className="text-gray-400" />
                </motion.span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[1px] bg-gray-800" />
      <div className="px-8 py-8 text-[10px] font-mono tracking-widest text-gray-500 uppercase bg-[#0a0a0a]">
        KHÁM PHÁ LỊCH SỬ HÀNG KHÔNG & VŨ TRỤ CỦA NHÂN LOẠI
      </div>
    </section>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AirSpacePage() {
  return (
    <div className="bg-[#c7cdd6] overflow-x-hidden">
      <GlobeHero />
      <ExploreSection />
      <ChapterSection />
    </div>
  )
}
