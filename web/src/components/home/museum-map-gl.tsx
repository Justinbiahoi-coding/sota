"use client"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { ORNAMENT_BOTTOM, ORNAMENT_LEFT, ORNAMENT_RIGHT, ORNAMENT_TOP } from "./ornament-assets"

// --- Museum destination data ---
const PINS = [
  {
    slug: "lich-su-hoa-ky",
    href: "/kham-pha",
    label: "Lịch sử Hoa Kỳ",
    accent: "#f87171",
    title: "Lịch sử Hoa Kỳ",
    desc: "Di sản văn hoá và lịch sử dân tộc Mỹ qua các thế kỷ — từ cách mạng đến kỷ nguyên số.",
    hours: "10:00–17:30",
    cta: "Xem thông tin",
  },
  {
    slug: "phong-tranh-chan-dung",
    href: "/kham-pha",
    label: "Phòng tranh Chân dung",
    accent: "#f472b6",
    title: "Phòng tranh Chân dung",
    desc: "Hơn 23.000 bức chân dung ghi lại lịch sử và văn hoá Hoa Kỳ từ thế kỷ 18 đến nay.",
    hours: "11:30–19:00",
    cta: "Xem thông tin",
  },
  {
    slug: "dat-ve",
    href: "/dat-ve",
    label: "Đặt vé",
    accent: "#fbbf24",
    title: "Đặt vé tham quan",
    desc: "Mua vé trước để ưu tiên vào cửa không chờ đợi — có vé gia đình và nhóm học sinh.",
    hours: null,
    cta: "Đặt ngay",
  },
  {
    slug: "lich-su-tu-nhien",
    href: "/bao-tang/lich-su-tu-nhien",
    label: "Lịch sử Tự nhiên",
    accent: "#38bdf8",
    title: "Lịch sử Tự nhiên",
    desc: "Hành trình 500 triệu năm qua các kỷ địa chất, từ đại dương nguyên thuỷ đến thế giới hiện đại.",
    hours: "10:00–17:30",
    cta: "Tham quan",
  },
  {
    slug: "trang-chu",
    href: "/",
    label: "Trang chủ",
    accent: "#34d399",
    title: "Smithsonian Institution",
    desc: "Khám phá toàn bộ cụm bảo tàng Smithsonian trong một trải nghiệm số hoá thống nhất.",
    hours: null,
    cta: "Về trang chủ",
  },
  {
    slug: "cua-hang",
    href: "/cua-hang",
    label: "Cửa hàng",
    accent: "#818cf8",
    title: "Cửa hàng Smithsonian",
    desc: "Quà lưu niệm và vật phẩm độc quyền từ Smithsonian — từ mô hình 3D đến sách nghệ thuật.",
    hours: null,
    cta: "Vào cửa hàng",
  },
  {
    slug: "trien-lam",
    href: "/dat-ve",
    label: "Triển lãm",
    accent: "#fb923c",
    title: "Triển lãm",
    desc: "Các triển lãm chuyên đề xoay quanh nghệ thuật, lịch sử và khoa học — cập nhật theo mùa và theo sự kiện đặc biệt.",
    hours: "10:00–18:00",
    cta: "Đặt vé triển lãm",
  },
  {
    slug: "lien-he",
    href: "/kham-pha",
    label: "Liên hệ",
    accent: "#a78bfa",
    title: "Hướng dẫn & Liên hệ",
    desc: "Hỗ trợ tham quan, hợp tác giáo dục và sơ đồ di chuyển quanh đại lộ National Mall.",
    hours: null,
    cta: "Xem chỉ dẫn",
  },
]

// Building sprite positions extracted from colosseum site CSS
// left/top/width/height as fractions of the base map canvas (1672×941)
const BUILDINGS = [
  {
    slug: "lich-su-hoa-ky",
    src: "/map-art-arbitrum.webp",
    left: 0.0898,
    top: 0.0528,
    w: 0.2258,
    h: 0.3801,
  },
  {
    slug: "phong-tranh-chan-dung",
    src: "/map-art-zcash.webp",
    left: 0.2666,
    top: 0.0844,
    w: 0.2248,
    h: 0.2475,
  },
  {
    slug: "dat-ve",
    src: "/map-art-ethereum.webp",
    left: 0.5088,
    top: 0.2231,
    w: 0.1803,
    h: 0.3955,
  },
  {
    slug: "lich-su-tu-nhien",
    src: "/map-art-robinhood.webp",
    left: 0.042,
    top: 0.339,
    w: 0.2029,
    h: 0.2631,
  },
  { slug: "trang-chu", src: "/map-art-base.webp", left: 0.074, top: 0.5389, w: 0.2161, h: 0.3201 },
  { slug: "cua-hang", src: "/map-art-tempo.webp", left: 0.4155, top: 0.5146, w: 0.2443, h: 0.314 },
  {
    slug: "trien-lam",
    src: "/map-art-solana.webp",
    left: 0.4004,
    top: 0.1366,
    w: 0.1977,
    h: 0.3152,
  },
  {
    slug: "lien-he",
    src: "/map-art-hyperliquid.webp",
    left: 0.2583,
    top: 0.6156,
    w: 0.2077,
    h: 0.2869,
  },
]

// --- GLSL ---
const VS = `
attribute vec2 aPos;
attribute vec2 aUv;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FS_BASE = `
precision mediump float;
uniform sampler2D uTex;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(uTex, vUv);
  float g = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  gl_FragColor = vec4(vec3(g * 0.35), 1.0);
}`

const FS_LAYER = `
precision mediump float;
uniform sampler2D uTex;
uniform float uGlow;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.04) discard;
  float g = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  vec3 dark = vec3(g * 0.35);
  vec3 lit  = c.rgb * vec3(1.25, 1.1, 0.6) + vec3(0.1, 0.05, 0.0);
  gl_FragColor = vec4(mix(dark, lit, uGlow), c.a);
}`

// --- WebGL helpers ---
function makeProgram(gl: WebGLRenderingContext, vs: string, fs: string) {
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const p = gl.createProgram()!
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vs))
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs))
  gl.linkProgram(p)
  return p
}

function makeTexture(gl: WebGLRenderingContext, img: HTMLImageElement) {
  const tex = gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  return tex
}

// Convert CSS % rect [0,1] → 4-vertex triangle-strip buffer (pos xy + uv)
function buildQuadBuffer(
  gl: WebGLRenderingContext,
  left: number,
  top: number,
  w: number,
  h: number
) {
  const x0 = left * 2 - 1
  const x1 = (left + w) * 2 - 1
  const y0 = 1 - top * 2
  const y1 = 1 - (top + h) * 2
  const buf = gl.createBuffer()!
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  // TL, BL, TR, BR  (triangle strip)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([x0, y0, 0, 0, x0, y1, 0, 1, x1, y0, 1, 0, x1, y1, 1, 1]),
    gl.STATIC_DRAW
  )
  return buf
}

type HitData = { data: Uint8ClampedArray; w: number; h: number }

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

function buildHitData(img: HTMLImageElement, scale = 0.5): HitData | undefined {
  const w = Math.round(img.naturalWidth * scale)
  const h = Math.round(img.naturalHeight * scale)
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const context = c.getContext("2d")
  if (!context || !w || !h) return
  context.drawImage(img, 0, 0, w, h)
  return { data: context.getImageData(0, 0, w, h).data, w, h }
}

function bindBuffer(gl: WebGLRenderingContext, prog: WebGLProgram, buf: WebGLBuffer) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  const pos = gl.getAttribLocation(prog, "aPos")
  const uv = gl.getAttribLocation(prog, "aUv")
  gl.enableVertexAttribArray(pos)
  gl.enableVertexAttribArray(uv)
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 16, 0)
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 16, 8)
}

// --- Component ---
export function MuseumMapGL() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [active, setActive] = useState("trang-chu")
  const [loaded, setLoaded] = useState(false)
  const activeRef = useRef("trang-chu")
  useEffect(() => {
    activeRef.current = active
  }, [active])

  const glowRef = useRef<Record<string, number>>(
    Object.fromEntries(PINS.map((p) => [p.slug, p.slug === "trang-chu" ? 1 : 0]))
  )
  const hitRef = useRef<Record<string, HitData>>({})

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let disposed = false
    let rafId = 0

    const glRaw = canvas.getContext("webgl", { alpha: false })
    if (!glRaw) return
    const gl: WebGLRenderingContext = glRaw

    const W = 1672
    const H = 941
    canvas.width = W
    canvas.height = H
    gl.viewport(0, 0, W, H)
    gl.clearColor(0.11, 0.09, 0.06, 1)

    const progBase = makeProgram(gl, VS, FS_BASE)
    const progLayer = makeProgram(gl, VS, FS_LAYER)

    // Fullscreen quad for base map
    const baseQuad = buildQuadBuffer(gl, 0, 0, 1, 1)

    let baseTex: WebGLTexture | null = null
    const layerData: Array<{ tex: WebGLTexture; buf: WebGLBuffer }> = []

    async function init() {
      const baseImg = await loadImage("/wf-base.webp")
      if (disposed) return
      baseTex = makeTexture(gl, baseImg)

      await Promise.all(
        BUILDINGS.map(async (b, i) => {
          const img = await loadImage(b.src)
          if (disposed) return
          layerData[i] = {
            tex: makeTexture(gl, img),
            buf: buildQuadBuffer(gl, b.left, b.top, b.w, b.h),
          }
          const hitData = buildHitData(img)
          if (hitData) hitRef.current[b.slug] = hitData
        })
      )

      if (!disposed) {
        setLoaded(true)
        startLoop()
      }
    }

    // Cache uniform locations once (getUniformLocation is an IPC call to GPU driver)
    const uBaseTex = gl.getUniformLocation(progBase, "uTex")
    const uLayerTex = gl.getUniformLocation(progLayer, "uTex")
    const uGlow = gl.getUniformLocation(progLayer, "uGlow")

    let lastT = 0
    let inView = false
    let initialized = false

    function startLoop() {
      if (rafId) return
      lastT = performance.now()
      function frame(t: number) {
        if (disposed || !inView) {
          rafId = 0
          return
        }
        const dt = Math.min((t - lastT) / 1000, 0.05)
        lastT = t

        // Animate glow
        const cur = activeRef.current
        for (const p of PINS) {
          const target = p.slug === cur ? 1 : 0
          const v = glowRef.current[p.slug] ?? 0
          glowRef.current[p.slug] = v + (target - v) * Math.min(1, 7 * dt)
        }

        gl.clear(gl.COLOR_BUFFER_BIT)

        // 1. Base map (darkened, full canvas)
        gl.disable(gl.BLEND)
        gl.useProgram(progBase)
        bindBuffer(gl, progBase, baseQuad)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, baseTex)
        gl.uniform1i(uBaseTex, 0)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

        // 2. Building layers with alpha blend
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
        gl.useProgram(progLayer)
        gl.uniform1i(uLayerTex, 0)

        BUILDINGS.forEach((b, i) => {
          const ld = layerData[i]
          if (!ld) return
          bindBuffer(gl, progLayer, ld.buf)
          gl.bindTexture(gl.TEXTURE_2D, ld.tex)
          gl.uniform1f(uGlow, glowRef.current[b.slug] ?? 0)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        })

        rafId = requestAnimationFrame(frame)
      }
      rafId = requestAnimationFrame(frame)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false
        inView = visible
        if (visible) {
          if (!initialized) {
            initialized = true
            init().catch(() => {
              /* images failed to load — stay in loading state */
            })
          } else {
            startLoop()
          }
        } else if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { rootMargin: "350px 0px" }
    )
    observer.observe(canvas)

    return () => {
      disposed = true
      inView = false
      observer.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
      // Free GPU resources explicitly to avoid leaking WebGL memory on remount
      if (baseTex) gl.deleteTexture(baseTex)
      gl.deleteBuffer(baseQuad)
      gl.deleteProgram(progBase)
      gl.deleteProgram(progLayer)
      layerData.forEach((ld) => {
        if (ld) {
          gl.deleteTexture(ld.tex)
          gl.deleteBuffer(ld.buf)
        }
      })
    }
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    const cw = rect.width
    const ch = rect.height

    // Test front-to-back (last rendered = frontmost)
    for (let i = BUILDINGS.length - 1; i >= 0; i--) {
      const b = BUILDINGS[i]
      const bx = b.left * cw
      const by = b.top * ch
      const bw = b.w * cw
      const bh = b.h * ch

      if (mx < bx || mx > bx + bw || my < by || my > by + bh) continue

      const hd = hitRef.current[b.slug]
      if (!hd) continue

      const u = (mx - bx) / bw
      const v = (my - by) / bh
      const px = Math.floor(u * hd.w)
      const py = Math.floor(v * hd.h)
      const alpha = hd.data[(py * hd.w + px) * 4 + 3]

      if (alpha > 32) {
        setActive(b.slug)
        return
      }
    }
  }, [])

  const sel = PINS.find((p) => p.slug === active)!

  return (
    <div className="mm-root">
      <style>{`
        .mm-root {
          background: #fff; color: #1a1a1a;
          font-family: "Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
          position: relative; isolation: isolate; z-index: 1;
        }
        .mm-wrap { max-width: 1360px; margin: 0 auto; padding: 0 4rem 5rem; }

        .mm-head {
          display: flex; align-items: baseline; justify-content: space-between;
          border-top: 2px solid #000; padding-top: 1.4rem; margin-bottom: 3rem;
          gap: 2rem;
        }
        .mm-title {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: clamp(1.6rem,2.5vw,2.4rem); font-weight: 700; line-height: 1.08;
          margin: 0; white-space: nowrap;
        }
        .mm-subtitle {
          font-size: 0.9rem; color: #757575; line-height: 1.6;
          max-width: 400px; margin: 0; text-align: right;
        }

        .mm-body {
          display: grid; grid-template-columns: 60fr 40fr;
          gap: 2.5rem; align-items: start;
        }

        /* canvas frame */
        .mm-canvas-wrap { position: relative; }
        .mm-ornament-t { position:absolute;top:0;left:0;right:0;height:66px;pointer-events:none;background-repeat:repeat-x;background-size:212px 66px; }
        .mm-ornament-b { position:absolute;bottom:0;left:0;right:0;height:66px;pointer-events:none;background-repeat:repeat-x;background-size:212px 66px; }
        .mm-ornament-l { position:absolute;top:66px;bottom:66px;left:0;width:67px;pointer-events:none;background-repeat:repeat-y;background-size:67px 214px; }
        .mm-ornament-r { position:absolute;top:66px;bottom:66px;right:0;width:67px;pointer-events:none;background-repeat:repeat-y;background-size:67px 214px; }
        .mm-canvas-inner { padding: 66px 67px; }
        .mm-canvas-frame {
          border: 2px solid #d7d7d7; padding: 4px;
          background: #0d0a14; position: relative; overflow: hidden;
        }

        /* info panel */
        .mm-panel {
          border-top: 3px solid var(--accent, #000);
          padding: 2rem 0 0;
          display: flex; flex-direction: column; min-height: 360px;
        }
        .mm-panel-label {
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.12em;
          text-transform: uppercase; color: #757575; margin: 0 0 1rem;
        }
        .mm-panel-title {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: clamp(2rem,3.5vw,2.8rem); font-weight: 700;
          font-style: italic; line-height: 1.08; margin: 0 0 1rem; color: #1a1a1a;
        }
        .mm-panel-hours {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: 1.5rem; font-style: italic; font-weight: 400;
          color: var(--accent, #1a1a1a); margin: 0 0 1.2rem; line-height: 1;
        }
        .mm-panel-desc {
          font-size: 0.95rem; line-height: 1.75; color: #3a3a3a; margin: 0 0 2rem;
        }
        .mm-panel-cta {
          font-size: 11px; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; color: #1a1a1a; text-decoration: none;
          display: inline-flex; align-items: center; gap: 8px;
          transition: gap 0.15s, color 0.15s;
        }
        .mm-panel-cta:hover { color: #eb0400; gap: 14px; }
        .mm-panel-dots {
          display: flex; gap: 6px; margin-top: auto; padding-top: 2rem;
          flex-wrap: wrap;
        }
        .mm-panel-dot {
          width: 7px; height: 7px; border-radius: 50%;
          border: none; padding: 0; cursor: pointer;
          background: #d7d7d7; transition: background 0.2s, transform 0.2s;
        }
        .mm-panel-dot.active { background: #000; transform: scale(1.5); }

        @media (max-width: 1024px) {
          .mm-wrap { padding: 0 2rem 4rem; }
          .mm-body { grid-template-columns: 1fr; }
          .mm-head { flex-direction: column; gap: 0.5rem; }
          .mm-subtitle { text-align: left; }
        }
        @media (max-width: 640px) {
          .mm-wrap { padding: 0 1.1rem 3rem; }
        }
      `}</style>

      <div className="mm-wrap">
        <div className="mm-head">
          <h2 className="mm-title">Khám phá Các Bảo Tàng</h2>
          <p className="mm-subtitle">
            Rê chuột vào công trình để xem thông tin — nhấp để đến thẳng địa điểm đó.
          </p>
        </div>

        <div className="mm-body">
          {/* WebGL canvas */}
          <div className="mm-canvas-wrap">
            <div className="mm-ornament-t" style={{ backgroundImage: `url("${ORNAMENT_TOP}")` }} />
            <div
              className="mm-ornament-b"
              style={{ backgroundImage: `url("${ORNAMENT_BOTTOM}")` }}
            />
            <div className="mm-ornament-l" style={{ backgroundImage: `url("${ORNAMENT_LEFT}")` }} />
            <div
              className="mm-ornament-r"
              style={{ backgroundImage: `url("${ORNAMENT_RIGHT}")` }}
            />
            <div className="mm-canvas-inner">
              <div className="mm-canvas-frame">
                <canvas
                  ref={canvasRef}
                  onMouseMove={handleMouseMove}
                  onClick={handleMouseMove as unknown as React.MouseEventHandler<HTMLCanvasElement>}
                  style={{
                    width: "135%",
                    aspectRatio: "1672/941",
                    display: "block",
                    cursor: "crosshair",
                    opacity: loaded ? 1 : 0,
                    transition: "opacity .5s",
                  }}
                />
                {!loaded && (
                  <div
                    className="font-mono"
                    style={{
                      position: "absolute",
                      inset: 4,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#0d0a14",
                      color: "#7A5A3A",
                      fontSize: 11,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                    }}
                  >
                    Đang tải…
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Info panel */}
          <div
            key={active}
            className="mm-panel"
            style={{ "--accent": sel.accent } as React.CSSProperties}
          >
            <p className="mm-panel-label font-mono">
              {sel.hours ? "Mở cửa hàng ngày" : "Smithsonian"}
            </p>
            <h3 className="mm-panel-title">{sel.title}</h3>
            {sel.hours && <p className="mm-panel-hours">{sel.hours}</p>}
            <p className="mm-panel-desc">{sel.desc}</p>
            <Link href={sel.href} className="mm-panel-cta font-mono">
              {sel.cta} →
            </Link>
            <div className="mm-panel-dots">
              {PINS.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  className={`mm-panel-dot${p.slug === active ? " active" : ""}`}
                  onClick={() => setActive(p.slug)}
                  aria-label={p.label}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
