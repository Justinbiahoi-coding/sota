"use client"

import { useCart } from "@/lib/cart-context"
import type { Product } from "@/lib/mock-data"
import { SHOP_CATEGORY_LABELS } from "@/lib/shop-discovery"
import { formatShopPrice } from "@/lib/shop-price"
import { ChevronLeft, ChevronRight, ShoppingBag, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import type * as ThreeTypes from "three"

export const MAX_GALLERY_PRODUCTS = 24
export const OUTER_WALL_SLOTS = 18
export const INNER_WALL_SLOTS = 12

export interface GalleryWallSlot {
  product: Product
  angle: number
  radius: number
  faceSign: 1 | -1
  isOuter: boolean
}

/**
 * Map catalog items onto a bounded circular corridor (18 outer + 12 inner frames,
 * using at most 24 unique products) so large live catalogs never freeze WebGL setup.
 */
export function buildGallerySlots(products: Product[]): GalleryWallSlot[] {
  if (products.length === 0) return []
  const featured = products.slice(0, MAX_GALLERY_PRODUCTS)
  const slots: GalleryWallSlot[] = []

  for (let s = 0; s < OUTER_WALL_SLOTS; s += 1) {
    slots.push({
      product: featured[s % featured.length],
      angle: (s * 2 * Math.PI) / OUTER_WALL_SLOTS,
      radius: 17.98,
      faceSign: 1,
      isOuter: true,
    })
  }

  for (let k = 0; k < INNER_WALL_SLOTS; k += 1) {
    const index = (k + Math.floor(featured.length / 2)) % featured.length
    slots.push({
      product: featured[index],
      angle: ((k + 0.5) * 2 * Math.PI) / INNER_WALL_SLOTS,
      radius: 12.22,
      faceSign: -1,
      isOuter: false,
    })
  }

  return slots
}

const CAT_PALETTE: Record<string, { bg: string; fg: string }> = {
  Postcard: { bg: "#E8D4B0", fg: "#5A3E10" },
  "Sách nghệ thuật": { bg: "#C0A890", fg: "#3A2818" },
  "Lưu niệm": { bg: "#C8A850", fg: "#4A3800" },
  "Thời trang": { bg: "#DCA8A8", fg: "#580A0A" },
}

function drawPlaceholderArtwork(
  ctx: CanvasRenderingContext2D,
  product: Product,
  fg: string,
  centerX: number,
  centerY: number
) {
  ctx.save()
  ctx.translate(centerX, centerY)
  ctx.strokeStyle = `${fg}cc`
  ctx.fillStyle = `${fg}cc`
  ctx.lineWidth = 4
  const s = 44
  if (product.category === "Postcard") {
    for (let k = 2; k >= 0; k -= 1) {
      ctx.save()
      ctx.rotate((k - 1) * 0.18)
      ctx.strokeRect(-s * 0.9, -s * 0.65, s * 1.8, s * 1.3)
      ctx.restore()
    }
  } else if (product.category === "Sách nghệ thuật") {
    ctx.strokeRect(-s, -s * 1.05, s * 2, s * 2)
    for (let k = -2; k <= 2; k += 1) {
      ctx.beginPath()
      ctx.arc(-s, k * s * 0.35, 4.5, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (product.category === "Thời trang") {
    ctx.save()
    ctx.rotate(-0.3)
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.moveTo(-s * 0.5, -s * 0.5)
    ctx.bezierCurveTo(-s * 0.3, s * 0.1, s * 0.3, -s * 0.1, s * 0.5, s * 0.5)
    ctx.stroke()
    ctx.restore()
  } else {
    ctx.beginPath()
    ctx.moveTo(0, -s)
    ctx.lineTo(s * 0.7, 0)
    ctx.lineTo(0, s)
    ctx.lineTo(-s * 0.7, 0)
    ctx.closePath()
    ctx.stroke()
  }
  ctx.restore()
}

function makeProductCanvas(
  product: Product,
  onPhotoLoaded?: (canvas: HTMLCanvasElement) => void
): HTMLCanvasElement {
  const W = 300
  const H = 400
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")
  if (!ctx) return canvas

  const pal = CAT_PALETTE[product.category] ?? { bg: "#B8CCBE", fg: "#2A4A38" }
  const grad = ctx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, `${pal.bg}b0`)
  grad.addColorStop(1, pal.bg)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = `${pal.fg}14`
  ctx.lineWidth = 1
  for (let x = 0; x < W; x += 30) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }
  for (let y = 0; y < H; y += 30) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }

  const matX = 22
  const matY = 22
  const matW = W - 44
  const matH = 226
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(matX, matY, matW, matH)
  ctx.strokeStyle = `${pal.fg}28`
  ctx.strokeRect(matX, matY, matW, matH)

  drawPlaceholderArtwork(ctx, product, pal.fg, W / 2, matY + matH / 2)

  ctx.fillStyle = pal.fg
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  const rawName = product.name.length > 36 ? `${product.name.slice(0, 35)}…` : product.name
  const words = rawName.split(" ")
  const half = Math.ceil(words.length / 2)
  const line1 = words.slice(0, half).join(" ")
  const line2 = words.slice(half).join(" ")
  ctx.font = `600 ${W * 0.056}px Georgia,serif`
  if (line2) {
    ctx.fillText(line1, W / 2, H * 0.72)
    ctx.fillText(line2, W / 2, H * 0.8)
  } else {
    ctx.fillText(line1, W / 2, H * 0.76)
  }
  ctx.font = `${W * 0.04}px monospace`
  ctx.fillStyle = `${pal.fg}aa`
  ctx.fillText(formatShopPrice(product.price, product.id), W / 2, H * 0.91)

  if (product.image && typeof window !== "undefined" && onPhotoLoaded) {
    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) return
      const pad = 10
      const boxW = matW - pad * 2
      const boxH = matH - pad * 2
      const ratio = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight)
      const drawW = img.naturalWidth * ratio
      const drawH = img.naturalHeight * ratio
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(matX + 1, matY + 1, matW - 2, matH - 2)
      ctx.drawImage(img, matX + (matW - drawW) / 2, matY + (matH - drawH) / 2, drawW, drawH)
      onPhotoLoaded(canvas)
    }
    img.src = product.image
  }

  return canvas
}

/**
 * Interactive 3D circular gallery showcasing up to 24 featured catalog products
 * with deduplicated canvas textures and full WebGL resource cleanup.
 */
export function Shop3DGallery({ products }: { products: Product[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const walkRef = useRef<(dir: number) => void>(() => {})
  const stepBackRef = useRef<() => void>(() => {})
  const refreshPhotosRef = useRef<(products: Product[]) => void>(() => {})
  const productsRef = useRef(products)
  const { addItem, items, hydrated } = useCart()
  const [panel, setPanel] = useState<Product | null>(null)
  const [addedId, setAddedId] = useState("")
  const [failedPanelImage, setFailedPanelImage] = useState("")
  // the room is rebuilt only when the hung products change, not each time one of their photos arrives
  const layoutKey = products
    .slice(0, MAX_GALLERY_PRODUCTS)
    .map(({ id }) => id)
    .join("|")

  useEffect(() => {
    productsRef.current = products
    refreshPhotosRef.current(products)
  }, [products])

  useEffect(() => {
    const slots = buildGallerySlots(productsRef.current)
    if (!canvasRef.current || slots.length === 0) return
    const canvas = canvasRef.current
    let disposed = false
    let cleanupImpl: (() => void) | undefined

    void import("three").then((THREE) => {
      if (disposed) return

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0xf6efe3)
      scene.fog = new THREE.Fog(0xf6efe3, 10, 46)
      const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100)
      scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55))

      const R = 18
      const RIN = 12.2
      const CH = 6.2

      function gradTex(stops: [number, string][]): ThreeTypes.CanvasTexture {
        const c = document.createElement("canvas")
        c.width = 4
        c.height = 256
        const ctx = c.getContext("2d")!
        const g = ctx.createLinearGradient(0, 0, 0, 256)
        stops.forEach(([t, col]) => g.addColorStop(t, col))
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 4, 256)
        const t = new THREE.CanvasTexture(c)
        t.wrapS = t.wrapT = THREE.RepeatWrapping
        return t
      }

      const outerTex = gradTex([
        [0, "#F0E5D0"],
        [0.6, "#FAF2E2"],
        [1, "#EBD9C0"],
      ])
      const outerW = new THREE.Mesh(
        Object.assign(new THREE.CylinderGeometry(R, R, CH, 120, 1, true), { name: "outer" }),
        new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: outerTex })
      )
      outerW.position.y = CH / 2
      scene.add(outerW)

      const innerTex = gradTex([
        [0, "#F3E8D8"],
        [0.5, "#FFF8EE"],
        [1, "#EDE0C8"],
      ])
      const innerW = new THREE.Mesh(
        new THREE.CylinderGeometry(RIN, RIN, CH, 96, 1, true),
        new THREE.MeshBasicMaterial({ side: THREE.FrontSide, map: innerTex })
      )
      innerW.position.y = CH / 2
      scene.add(innerW)

      const flGeo = new THREE.CircleGeometry(R, 120)
      flGeo.rotateX(-Math.PI / 2)
      const flC = document.createElement("canvas")
      flC.width = flC.height = 512
      const flCtx = flC.getContext("2d")!
      const flGr = flCtx.createRadialGradient(256, 256, (256 * RIN) / R, 256, 256, 256)
      flGr.addColorStop(0, "#E8D4B0")
      flGr.addColorStop(1, "#E0C8A0")
      flCtx.fillStyle = flGr
      flCtx.fillRect(0, 0, 512, 512)
      const floorTex = new THREE.CanvasTexture(flC)
      scene.add(new THREE.Mesh(flGeo, new THREE.MeshBasicMaterial({ map: floorTex })))

      const clGeo = new THREE.CircleGeometry(R, 120)
      clGeo.rotateX(-Math.PI / 2)
      const cl = new THREE.Mesh(
        clGeo,
        new THREE.MeshBasicMaterial({ color: 0xfaf0df, side: THREE.BackSide })
      )
      cl.position.y = CH
      scene.add(cl)

      const PW = 1.36
      const PH = (PW * 4) / 3
      const PY = 1.95
      const planeGeo = new THREE.PlaneGeometry(PW, PH)
      const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.025)
      const frameMat = new THREE.MeshBasicMaterial({ color: 0xc8a058 })
      const textureByProductId = new Map<string, ThreeTypes.CanvasTexture>()
      const photoByProductId = new Map<string, string>()
      const printMeshes: Array<{ mesh: ThreeTypes.Mesh; product: Product; isOuter: boolean }> = []

      function getProductTexture(product: Product): ThreeTypes.CanvasTexture {
        const cached = textureByProductId.get(product.id)
        if (cached) return cached
        let tex: ThreeTypes.CanvasTexture | null = null
        const texCanvas = makeProductCanvas(product, () => {
          if (!disposed && tex) tex.needsUpdate = true
        })
        tex = new THREE.CanvasTexture(texCanvas)
        tex.colorSpace = THREE.SRGBColorSpace
        textureByProductId.set(product.id, tex)
        photoByProductId.set(product.id, product.image)
        return tex
      }

      // a photo that arrives later is painted onto the existing frame instead of rebuilding the room
      refreshPhotosRef.current = (latest) => {
        for (const product of latest.slice(0, MAX_GALLERY_PRODUCTS)) {
          const tex = textureByProductId.get(product.id)
          if (!tex || !product.image || photoByProductId.get(product.id) === product.image) continue
          photoByProductId.set(product.id, product.image)
          tex.image = makeProductCanvas(product, () => {
            if (!disposed) tex.needsUpdate = true
          })
          tex.needsUpdate = true
        }
      }

      for (const slot of slots) {
        const { product, angle, radius, faceSign, isOuter } = slot
        const tex = getProductTexture(product)
        const mesh = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: tex, fog: true }))
        const meshRadius = radius - faceSign * 0.04
        const frameRadius = radius - faceSign * 0.015
        const facingY = -angle - (faceSign * Math.PI) / 2

        mesh.position.set(Math.cos(angle) * meshRadius, PY, Math.sin(angle) * meshRadius)
        mesh.rotation.y = facingY
        scene.add(mesh)
        printMeshes.push({ mesh, product, isOuter })

        const frame = new THREE.Mesh(frameGeo, frameMat)
        frame.position.set(Math.cos(angle) * frameRadius, PY, Math.sin(angle) * frameRadius)
        frame.rotation.y = facingY
        scene.add(frame)
      }

      const D = 0.14
      const STEP = (2 * Math.PI) / OUTER_WALL_SLOTS
      let th = D
      let target = D
      let focused = false
      let focusedAng = 0
      type Glide = {
        t0: number
        dur: number
        th0: number
        th1: number
        r0: number
        r1: number
        yaw0: number
        yaw1: number
        y0: number
        y1: number
        p0: number
        p1: number
      }
      let glide: Glide | null = null
      const walk = { r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 }

      const lerp = (a: number, b: number, t: number) => a + (b - a) * t
      const easeOut4 = (t: number) => 1 - (1 - t) ** 4
      const easeOut2 = (t: number) => 1 - (1 - t) ** 2

      function pose(thV: number, r: number, yaw: number, y: number, pitch: number) {
        camera.position.set(r * Math.cos(thV), y, r * Math.sin(thV))
        const tan = new THREE.Vector3(Math.sin(thV), 0, -Math.cos(thV))
        const nor = new THREE.Vector3(Math.cos(thV), 0, Math.sin(thV))
        const dir = new THREE.Vector3()
          .addScaledVector(tan, Math.cos(yaw))
          .addScaledVector(nor, Math.sin(yaw))
        camera.lookAt(
          camera.position
            .clone()
            .add(dir)
            .add(new THREE.Vector3(0, pitch, 0))
        )
      }

      function stepBack() {
        focused = false
        target = focusedAng + D
        glide = {
          t0: performance.now(),
          dur: 900,
          th0: focusedAng,
          th1: focusedAng + D,
          r0: camera.position.length(),
          r1: walk.r,
          yaw0: Math.PI / 2,
          yaw1: walk.yaw,
          y0: PY - 0.52,
          y1: walk.y,
          p0: 0,
          p1: walk.pitch,
        }
        setPanel(null)
      }
      stepBackRef.current = () => {
        if (focused) stepBack()
        else setPanel(null)
      }

      walkRef.current = (dir: number) => {
        if (focused) {
          stepBack()
          return
        }
        target += dir * STEP * 2
      }

      const ray = new THREE.Raycaster()
      const mouse = new THREE.Vector2()
      let ptrDown: { x: number; y: number; th: number } | null = null
      let dragged = false

      const onWheel = (e: WheelEvent) => {
        // the page keeps scrolling until the visitor steps into the room (click or Tab onto it)
        if (document.activeElement !== canvas) return
        e.preventDefault()
        if (focused) {
          stepBack()
          return
        }
        target += (e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY) * 0.0016
      }

      const onPointerDown = (e: PointerEvent) => {
        canvas.focus({ preventScroll: true })
        ptrDown = { x: e.clientX, y: e.clientY, th: target }
        dragged = false
        canvas.setPointerCapture?.(e.pointerId)
        canvas.style.cursor = "grabbing"
      }

      const onPointerMove = (e: PointerEvent) => {
        if (!ptrDown) return
        const dx = e.clientX - ptrDown.x
        const dy = e.clientY - ptrDown.y
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
          dragged = true
          if (focused) {
            stepBack()
            ptrDown = null
            return
          }
          target = ptrDown.th - (Math.abs(dx) > Math.abs(dy) ? dx : dy) * 0.0022
        }
      }

      const onPointerUp = (e: PointerEvent) => {
        canvas.style.cursor = "grab"
        if (!dragged) {
          const rect = canvas.getBoundingClientRect()
          mouse.set(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            -((e.clientY - rect.top) / rect.height) * 2 + 1
          )
          ray.setFromCamera(mouse, camera)
          const hits = ray.intersectObjects(printMeshes.map((p) => p.mesh))
          if (hits.length) {
            const hit = printMeshes.find((p) => p.mesh === hits[0].object)!
            const wp = new THREE.Vector3()
            hit.mesh.getWorldPosition(wp)
            let ang = Math.atan2(wp.z, wp.x)
            while (ang - th > Math.PI) ang -= 2 * Math.PI
            while (th - ang > Math.PI) ang += 2 * Math.PI
            focusedAng = ang
            focused = true
            const rF = hit.isOuter ? R - 4.26 : RIN + 4.26
            const yawF = hit.isOuter ? Math.PI / 2 : -Math.PI / 2
            glide = {
              t0: performance.now(),
              dur: 950,
              th0: th,
              th1: ang,
              r0: walk.r,
              r1: rF,
              yaw0: walk.yaw,
              yaw1: yawF,
              y0: walk.y,
              y1: PY - 0.52,
              p0: walk.pitch,
              p1: 0,
            }
            setFailedPanelImage("")
            setPanel(hit.product)
          } else if (focused) {
            stepBack()
          }
        }
        ptrDown = null
      }

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" && focused) stepBack()
        const forward = e.key === "ArrowRight" || e.key === "ArrowDown"
        const backward = e.key === "ArrowLeft" || e.key === "ArrowUp"
        if (!forward && !backward) return
        e.preventDefault()
        if (focused) stepBack()
        else target += (forward ? 1 : -1) * STEP * 2
      }

      canvas.addEventListener("wheel", onWheel, { passive: false })
      canvas.addEventListener("pointerdown", onPointerDown)
      canvas.addEventListener("pointermove", onPointerMove)
      canvas.addEventListener("pointerup", onPointerUp)
      canvas.addEventListener("keydown", onKeyDown)

      const obs = new ResizeObserver(() => {
        const W = canvas.clientWidth
        const H = canvas.clientHeight
        if (!W || !H) return
        renderer.setSize(W, H, false)
        camera.aspect = W / H
        camera.fov = W < H ? 70 : 56
        camera.updateProjectionMatrix()
      })
      obs.observe(canvas)
      {
        const W = canvas.clientWidth || innerWidth
        const H = canvas.clientHeight || 480
        renderer.setSize(W, H, false)
        camera.aspect = W / H
        camera.updateProjectionMatrix()
      }

      let last = 0
      let rafId = 0
      function frame(now: number) {
        if (disposed) return
        rafId = requestAnimationFrame(frame)
        const dt = Math.min((now - last) / 1000, 0.1)
        last = now
        if (glide) {
          const t = Math.min(1, (now - glide.t0) / glide.dur)
          const e = easeOut4(t)
          const e2 = easeOut2(t)
          pose(
            lerp(glide.th0, glide.th1, e),
            lerp(glide.r0, glide.r1, e2),
            lerp(glide.yaw0, glide.yaw1, e2),
            lerp(glide.y0, glide.y1, e2),
            lerp(glide.p0, glide.p1, e2)
          )
          if (!focused) th = lerp(glide.th0, glide.th1, e)
          if (t >= 1) {
            th = glide.th1
            glide = null
          }
        } else if (!focused) {
          th += (target - th) * (1 - Math.exp(-dt / 0.36))
          pose(th, walk.r, walk.yaw, walk.y, walk.pitch)
        }
        renderer.render(scene, camera)
      }
      rafId = requestAnimationFrame(frame)

      cleanupImpl = () => {
        disposed = true
        cancelAnimationFrame(rafId)
        obs.disconnect()
        canvas.removeEventListener("wheel", onWheel)
        canvas.removeEventListener("pointerdown", onPointerDown)
        canvas.removeEventListener("pointermove", onPointerMove)
        canvas.removeEventListener("pointerup", onPointerUp)
        canvas.removeEventListener("keydown", onKeyDown)
        refreshPhotosRef.current = () => {}
        stepBackRef.current = () => {}
        outerTex.dispose()
        innerTex.dispose()
        floorTex.dispose()
        textureByProductId.forEach((tex) => tex.dispose())
        textureByProductId.clear()
        scene.traverse((obj) => {
          if ((obj as ThreeTypes.Mesh).isMesh) {
            const m = obj as ThreeTypes.Mesh
            m.geometry.dispose()
            if (Array.isArray(m.material)) {
              m.material.forEach((mt: ThreeTypes.Material) => mt.dispose())
            } else {
              ;(m.material as ThreeTypes.Material).dispose()
            }
          }
        })
        renderer.dispose()
        // free the GL context now rather than waiting for GC; toggling the room often can exhaust contexts
        renderer.forceContextLoss()
      }
    })

    return () => {
      disposed = true
      cleanupImpl?.()
    }
  }, [layoutKey])

  const hasPanelPhoto = Boolean(panel?.image) && failedPanelImage !== panel?.image

  return (
    <div className="relative w-full" style={{ height: "calc(100vh - 112px)", minHeight: 480 }}>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="Phòng trưng bày 3D các vật phẩm lưu niệm. Dùng phím mũi tên để đi dọc hành lang."
        className="block w-full h-full outline-offset-[-3px] focus-visible:outline-2 focus-visible:outline-[#c81e1e]"
        style={{ cursor: "grab" }}
      />

      {products.length === 0 ? (
        <div className="absolute inset-0 grid place-items-center bg-[#F6EFE3]/90 p-6 text-center">
          <div>
            <p className="font-heading text-3xl text-stone-900">Phòng trưng bày đang trống</p>
            <p className="mt-2 text-sm text-stone-600">
              Không có vật phẩm nào khớp bộ lọc hiện tại. Hãy đổi danh mục hoặc từ khóa tìm kiếm.
            </p>
          </div>
        </div>
      ) : (
        <ul className="sr-only" aria-label="Vật phẩm trong phòng trưng bày">
          {products.slice(0, MAX_GALLERY_PRODUCTS).map((product) => (
            <li key={product.id}>
              <Link href={`/cua-hang/${product.slug}`}>{product.name}</Link>
            </li>
          ))}
        </ul>
      )}

      <div className="pointer-events-none absolute bottom-6 right-6 text-right text-xs text-stone-500">
        <span className="block">
          Bấm vào phòng rồi cuộn, kéo hoặc dùng phím mũi tên để đi dọc hành lang
        </span>
        <span className="block">Nhấn vào vật phẩm để xem chi tiết</span>
      </div>

      <div
        className={`absolute left-4 top-1/2 -translate-y-1/2 flex-col gap-2 ${products.length ? "flex" : "hidden"}`}
      >
        <button
          type="button"
          aria-label="Di chuyển sang trái"
          onClick={() => walkRef.current(-1)}
          className="size-10 rounded-full border border-stone-300 bg-white/90 flex items-center justify-center hover:bg-stone-100 shadow-sm cursor-pointer"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Di chuyển sang phải"
          onClick={() => walkRef.current(1)}
          className="size-10 rounded-full border border-stone-300 bg-white/90 flex items-center justify-center hover:bg-stone-100 shadow-sm cursor-pointer"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        className={`absolute inset-y-0 right-0 w-72 md:w-80 bg-white border-l border-[#e2e2df] flex flex-col transition-transform duration-300 ${panel ? "translate-x-0" : "translate-x-full"}`}
      >
        {panel && (
          <>
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <span className="text-xs text-stone-500">
                {SHOP_CATEGORY_LABELS[panel.category] ?? panel.category}
              </span>
              <button
                type="button"
                aria-label="Đóng chi tiết sản phẩm"
                onClick={() => stepBackRef.current()}
                className="p-1 hover:bg-stone-100 rounded cursor-pointer"
              >
                <X className="size-4 text-stone-500" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {hasPanelPhoto ? (
                <div className="relative w-full aspect-[4/3] border border-[#e2e2df] bg-white mb-4 overflow-hidden">
                  <Image
                    src={panel.image}
                    alt={panel.name}
                    fill
                    sizes="320px"
                    className="object-contain p-3"
                    onError={() => setFailedPanelImage(panel.image)}
                  />
                </div>
              ) : (
                <div
                  className="w-full aspect-[4/3] mb-4 flex items-center justify-center border border-[#e2e2df] text-xs text-stone-700"
                  style={{ background: (CAT_PALETTE[panel.category] ?? { bg: "#B8CCBE" }).bg }}
                >
                  Ảnh đang cập nhật
                </div>
              )}
              <h3 className="font-heading text-xl font-light italic text-stone-900 leading-snug">
                {panel.name}
              </h3>
              <p className="mt-1 font-heading text-lg font-semibold text-[#92400e]">
                {formatShopPrice(panel.price, panel.id)}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{panel.description}</p>
              {panel.inventory === 0 && (
                <p className="mt-3 font-mono text-xs tracking-wider text-red-600">HẾT HÀNG</p>
              )}
            </div>
            <div className="border-t border-stone-200 px-5 py-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  addItem({
                    productId: panel.id,
                    name: panel.name,
                    price: panel.price,
                    image: panel.image || "/souvenirs-editorial.webp",
                    museumSlug: panel.museumSlug,
                    inventory: panel.inventory,
                  })
                  setAddedId(panel.id)
                }}
                disabled={
                  !hydrated ||
                  panel.inventory <= (items.find((item) => item.productId === panel.id)?.qty ?? 0)
                }
                className="gallery-action w-full"
              >
                <ShoppingBag className="size-3.5" aria-hidden="true" />
                Thêm vào giỏ
              </button>
              <p role="status" className="min-h-5 text-center text-xs text-emerald-800">
                {addedId === panel.id ? (
                  <>
                    Đã thêm vào giỏ ·{" "}
                    <Link href="/gio-hang" className="underline">
                      Xem giỏ hàng
                    </Link>
                  </>
                ) : null}
              </p>
              <Link
                href={`/cua-hang/${panel.slug}`}
                className="text-center text-xs text-stone-500 hover:text-stone-900 transition border-b border-transparent hover:border-stone-400 pb-0.5"
              >
                Xem chi tiết
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
