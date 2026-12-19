"use client"

import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import type * as ThreeTypes from "three"

// ── Portrait data ─────────────────────────────────────────────────────────────
const PORTRAITS = [
  {
    id: "p1",
    title: "George Washington",
    artist: "Gilbert Stuart",
    year: "1796",
    medium: "Sơn dầu trên vải",
    desc: "Chân dung chính thức đầu tiên của tổng thống Hoa Kỳ, là hình tượng đúc tiền và con tem nổi tiếng nhất thế giới.",
    url: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=900&q=85",
  },
  {
    id: "p2",
    title: "John Herschel",
    artist: "Julia Margaret Cameron",
    year: "1867",
    medium: "Nhiếp ảnh albumen",
    desc: "Chân dung nhà thiên văn học John Herschel — tác phẩm nhiếp ảnh nghệ thuật đặt khuôn mặt con người lên ngang tầm hội họa.",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=85",
  },
  {
    id: "p3",
    title: "Chân dung Thế kỷ",
    artist: "John Singer Sargent",
    year: "1884",
    medium: "Sơn dầu trên vải",
    desc: "Một trong những tác phẩm gây tranh cãi nhất thế kỷ 19, nay được coi là đỉnh cao của chủ nghĩa Ấn tượng chân dung.",
    url: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=900&q=85",
  },
  {
    id: "p4",
    title: "Chân dung Tự họa",
    artist: "Rembrandt van Rijn",
    year: "1659",
    medium: "Sơn dầu trên vải",
    desc: "Một trong hơn 90 tác phẩm tự họa của Rembrandt — cuộc hành trình nội tâm sâu sắc nhất trong lịch sử hội họa phương Tây.",
    url: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900&q=85",
  },
  {
    id: "p5",
    title: "Madame X",
    artist: "John Singer Sargent",
    year: "1884",
    medium: "Sơn dầu trên vải",
    desc: "Chân dung Virginie Gautreau với tư thế kiêu sa và làn da trắng ngà — biểu tượng bất diệt của thẩm mỹ Belle Époque.",
    url: "https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=900&q=85",
  },
  {
    id: "p6",
    title: "Abraham Lincoln",
    artist: "Alexander Gardner",
    year: "1863",
    medium: "Nhiếp ảnh collodion",
    desc: "Chụp chỉ 5 tháng trước Gettysburg Address — khuôn mặt mang dấu ấn của cuộc nội chiến khốc liệt nhất nước Mỹ.",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=85",
  },
  {
    id: "p7",
    title: "Harriet Tubman",
    artist: "Vô danh",
    year: "1868–1869",
    medium: "Nhiếp ảnh albumen",
    desc: "Một trong số ít bức ảnh còn lại của người phụ nữ được mệnh danh 'Moses của người da đen', huyền thoại Underground Railroad.",
    url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=900&q=85",
  },
  {
    id: "p8",
    title: "Clara Barton",
    artist: "Mathew Brady Studio",
    year: "1865",
    medium: "Nhiếp ảnh albumen",
    desc: "Người sáng lập Hội Chữ thập đỏ Hoa Kỳ, nhìn thẳng vào ống kính với ánh mắt bình thản sau những năm tháng chiến trường.",
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900&q=85",
  },
]

// ── Three.js scene ────────────────────────────────────────────────────────────
function buildScene(canvas: HTMLCanvasElement) {
  let THREE: typeof ThreeTypes
  let animId: number
  let renderer: ThreeTypes.WebGLRenderer
  let camera: ThreeTypes.PerspectiveCamera
  let scene: ThreeTypes.Scene
  let meshes: ThreeTypes.Mesh[] = []

  const scrollProg = { value: 0, target: 0 }
  const focused = { index: -1 }

  async function init() {
    THREE = await import("three")

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(canvas.clientWidth, canvas.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1

    scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0a0806)
    scene.fog = new THREE.Fog(0x0a0806, 14, 28)

    camera = new THREE.PerspectiveCamera(55, canvas.clientWidth / canvas.clientHeight, 0.1, 50)

    // ── Lighting ──────────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xfff5e4, 0.35))

    const sun = new THREE.DirectionalLight(0xfff2d9, 0.6)
    sun.position.set(0, 10, 0)
    scene.add(sun)

    // ── Floor ─────────────────────────────────────────────────────────────────
    const floorGeo = new THREE.PlaneGeometry(40, 40)
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.9 })
    const floor = new THREE.Mesh(floorGeo, floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -1.4
    scene.add(floor)

    // ── Curved path ───────────────────────────────────────────────────────────
    // Half-arc from -75° to +75° at radius 6, camera walks at radius 3
    const ARC = Math.PI * 1.1 // ~198° sweep
    const R_WALL = 6.5 // painting wall radius
    const R_CAM = 2.8 // camera track radius
    const N = PORTRAITS.length

    // Camera path control points
    const camPoints: ThreeTypes.Vector3[] = []
    for (let i = 0; i <= 24; i++) {
      const θ = -ARC / 2 + (ARC / 24) * i
      camPoints.push(new THREE.Vector3(Math.sin(θ) * R_CAM, 0, Math.cos(θ) * R_CAM))
    }
    const camCurve = new THREE.CatmullRomCurve3(camPoints)

    // ── Paintings ─────────────────────────────────────────────────────────────
    const loader = new THREE.TextureLoader()
    loader.crossOrigin = "anonymous"

    meshes = []

    for (let i = 0; i < N; i++) {
      const θ = -ARC / 2 + (ARC / (N - 1)) * i
      const portrait = PORTRAITS[i]

      // Frame border
      const frameGeo = new THREE.BoxGeometry(1.52, 2.02, 0.07)
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0xd4a84b,
        metalness: 0.6,
        roughness: 0.4,
      })
      const frame = new THREE.Mesh(frameGeo, frameMat)

      // Canvas (painting surface)
      const canvasGeo = new THREE.PlaneGeometry(1.3, 1.8)
      const tex = loader.load(portrait.url)
      tex.colorSpace = THREE.SRGBColorSpace
      const canvasMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
      const painting = new THREE.Mesh(canvasGeo, canvasMat)
      painting.position.z = 0.045
      painting.userData = { portraitIndex: i }

      const group = new THREE.Group()
      group.add(frame)
      group.add(painting)

      // Position on outer arc, face inward
      const x = Math.sin(θ) * R_WALL
      const z = Math.cos(θ) * R_WALL
      group.position.set(x, 0, z)
      group.lookAt(0, 0, 0)
      group.rotateY(Math.PI) // face outward from center

      // Spot light above each painting
      const spot = new THREE.SpotLight(0xfff3d0, 1.8, 6, Math.PI / 7, 0.4)
      spot.position.set(x * 0.75, 2.6, z * 0.75)
      spot.target = group
      scene.add(spot)
      scene.add(spot.target)

      scene.add(group)
      meshes.push(painting)
    }

    // ── Animate ───────────────────────────────────────────────────────────────
    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2(-999, -999)

    function tick() {
      animId = requestAnimationFrame(tick)

      scrollProg.value += (scrollProg.target - scrollProg.value) * 0.07

      if (focused.index < 0) {
        const pt = camCurve.getPointAt(scrollProg.value)
        const look = camCurve.getPointAt(Math.min(scrollProg.value + 0.01, 1))
        camera.position.lerp(pt, 0.12)
        camera.lookAt(look.x * 2.2, 0, look.z * 2.2)
      }

      // Hover glow
      raycaster.setFromCamera(mouse, camera)
      const hits = raycaster.intersectObjects(meshes)
      meshes.forEach((m) => {
        const mat = m.material as ThreeTypes.MeshStandardMaterial
        mat.emissive.set(hits[0]?.object === m ? 0x332200 : 0x000000)
      })

      renderer.render(scene, camera)
    }
    tick()

    return { camCurve, focused, raycaster, mouse }
  }

  function resize() {
    if (!camera || !renderer) return
    camera.aspect = canvas.clientWidth / canvas.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(canvas.clientWidth, canvas.clientHeight)
  }

  function destroy() {
    cancelAnimationFrame(animId)
    renderer?.dispose()
  }

  return { init, resize, destroy, scrollProg, focused }
}

// ── React component ───────────────────────────────────────────────────────────
export default function PortraitGallery() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<ReturnType<typeof buildScene> | undefined>(undefined)
  const raycasterRef = useRef<
    | {
        raycaster: ThreeTypes.Raycaster
        mouse: ThreeTypes.Vector2
        camCurve: ThreeTypes.CatmullRomCurve3
        focused: { index: number }
      }
    | undefined
  >(undefined)
  const [selected, setSelected] = useState<number>(-1)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const sc = buildScene(canvas)
    sceneRef.current = sc

    sc.init().then((refs) => {
      raycasterRef.current = refs
      setLoaded(true)
    })

    const onResize = () => sc.resize()
    window.addEventListener("resize", onResize)

    const onScroll = (e: WheelEvent) => {
      if (selected >= 0) return
      e.preventDefault()
      sc.scrollProg.target = Math.max(0, Math.min(1, sc.scrollProg.target + e.deltaY * 0.0008))
    }
    canvas.addEventListener("wheel", onScroll, { passive: false })

    return () => {
      sc.destroy()
      window.removeEventListener("resize", onResize)
      canvas.removeEventListener("wheel", onScroll)
    }
  }, [selected])

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = raycasterRef.current
    if (!r) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    r.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    r.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  }, [])

  const onClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = raycasterRef.current
    const sc = sceneRef.current
    if (!r || !sc) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    r.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    r.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    // meshes access via scene — just navigate via scroll index
    const idx = Math.round(sc.scrollProg.value * (PORTRAITS.length - 1))
    setSelected(idx)
  }, [])

  const close = () => setSelected(-1)
  const prev = () => setSelected((s: number) => Math.max(0, s - 1))
  const next = () => setSelected((s: number) => Math.min(PORTRAITS.length - 1, s + 1))

  const portrait = selected >= 0 ? PORTRAITS[selected] : null

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#0a0806]">
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="h-full w-full cursor-crosshair"
        onMouseMove={onMouseMove}
        onClick={onClick}
      />

      {/* Loader */}
      {!loaded && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0a0806]">
          <p className="font-mono text-xs tracking-[0.2em] text-[#c8b89a] uppercase">
            Đang tải triển lãm
          </p>
          <div className="h-px w-32 bg-[#c8b89a]/20 overflow-hidden">
            <div className="h-full w-1/2 bg-[#c8b89a] animate-pulse" />
          </div>
        </div>
      )}

      {/* Top bar */}
      {loaded && (
        <div className="pointer-events-none absolute top-6 left-0 right-0 flex justify-between px-8">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#c8b89a]/60 uppercase">
              National Portrait Gallery
            </p>
            <h1 className="font-heading text-lg font-semibold text-[#f5ede0] mt-0.5">
              Phòng tranh Chân dung Quốc gia
            </h1>
          </div>
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#c8b89a]/50 self-end pb-1 uppercase">
            Cuộn để khám phá · Click để xem chi tiết
          </p>
        </div>
      )}

      {/* Progress dots */}
      {loaded && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {PORTRAITS.map((_, i) => {
            const prog = sceneRef.current?.scrollProg.value ?? 0
            const active = Math.round(prog * (PORTRAITS.length - 1)) === i
            return (
              <span
                key={i}
                className={`block h-px transition-all duration-300 ${active ? "w-6 bg-[#c8b89a]" : "w-2 bg-[#c8b89a]/30"}`}
              />
            )
          })}
        </div>
      )}

      {/* Detail overlay */}
      {portrait && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={close}
        >
          <div
            className="relative mx-4 flex max-w-2xl flex-col gap-0 overflow-hidden border border-[#c8b89a]/30 bg-[#0f0d0a] shadow-2xl sm:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portrait.url}
              alt={portrait.title}
              className="h-72 w-full object-cover sm:h-auto sm:w-56 sm:object-top"
            />

            {/* Info */}
            <div className="flex flex-col justify-between gap-4 p-6">
              <div>
                <p className="font-mono text-[9px] tracking-[0.2em] text-[#c8b89a]/60 uppercase mb-2">
                  {portrait.medium} · {portrait.year}
                </p>
                <h2 className="font-heading text-2xl font-bold text-[#f5ede0] leading-tight">
                  {portrait.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-[#c8b89a]/70">{portrait.artist}</p>
                <p className="mt-4 text-sm leading-relaxed text-[#d4c4aa]/80">{portrait.desc}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#c8b89a]/15">
                <div className="flex gap-3">
                  <button
                    onClick={prev}
                    disabled={selected === 0}
                    className="flex h-8 w-8 items-center justify-center border border-[#c8b89a]/30 text-[#c8b89a] hover:border-[#c8b89a] disabled:opacity-20 transition-colors"
                    aria-label="Trước"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    onClick={next}
                    disabled={selected === PORTRAITS.length - 1}
                    className="flex h-8 w-8 items-center justify-center border border-[#c8b89a]/30 text-[#c8b89a] hover:border-[#c8b89a] disabled:opacity-20 transition-colors"
                    aria-label="Tiếp"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
                <button
                  onClick={close}
                  className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] uppercase text-[#c8b89a]/50 hover:text-[#c8b89a] transition-colors"
                >
                  <X size={10} /> Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
