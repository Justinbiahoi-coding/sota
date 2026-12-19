import * as THREE from "three"
import {
  HALL,
  type Point,
  SHOP_STOP,
  type Stop,
  bays,
  benches,
  canStand,
  regionOf,
  route,
  slide,
  stopById,
  stopInView,
  stops,
} from "./hall-plan"

export type HallEvents = {
  /** The work the visitor is standing in front of, or null. */
  onFocus: (id: string | null) => void
  /** Index of the bay the visitor is in, -1 for the nave. */
  onArea: (bay: number) => void
  onMove: (x: number, z: number, yaw: number) => void
  onLost: () => void
}

export type HallStage = ReturnType<typeof createHallStage>

const WALK = 3.1
const STROLL = 4.4
const TURN = 1.9
const LOOK = 0.0042
const INK = "#1c1917"
const STONE = "#ebe5d9"

/** Forward, sideways and turning for each key. */
const KEYS: Record<string, [number, number, number]> = {
  ArrowUp: [1, 0, 0],
  KeyW: [1, 0, 0],
  ArrowDown: [-1, 0, 0],
  KeyS: [-1, 0, 0],
  KeyA: [0, -1, 0],
  KeyD: [0, 1, 0],
  ArrowLeft: [0, 0, 1],
  ArrowRight: [0, 0, -1],
}

type Painter = (paint: CanvasRenderingContext2D, width: number, height: number) => void
type Hung = {
  stop: Stop
  picture: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  frame: THREE.Mesh
  label: THREE.Mesh
  asked: boolean
}

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value))
}

function turnToward(from: number, to: number, share: number) {
  const gap = Math.atan2(Math.sin(to - from), Math.cos(to - from))
  return from + gap * Math.min(1, share)
}

function fitText(
  paint: CanvasRenderingContext2D,
  text: string,
  width: number,
  size: number,
  font: (size: number) => string
) {
  let fitted = size
  paint.font = font(fitted)
  while (fitted > 12 && paint.measureText(text).width > width) {
    fitted -= 2
    paint.font = font(fitted)
  }
  return fitted
}

function wrapText(paint: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word
    if (line && paint.measureText(next).width > width) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function paintFloor(paint: CanvasRenderingContext2D, width: number, height: number) {
  const tones = [
    "#c6a87f",
    "#c0a178",
    "#cbad85",
    "#bd9e74",
    "#c4a67c",
    "#c2a37a",
    "#c9ab82",
    "#bb9c72",
  ]
  const plank = width / 8
  for (let column = 0; column < 8; column++) {
    const shift = (column * 197) % height
    for (let piece = -2; piece < 2; piece++) {
      paint.fillStyle = tones[(column * 3 + piece + 10) % tones.length]
      paint.fillRect(column * plank, shift + (piece * height) / 2, plank, height / 2)
      paint.fillStyle = "rgba(74, 52, 28, .22)"
      paint.fillRect(column * plank, shift + (piece * height) / 2, plank, 1.5)
    }
    paint.fillStyle = "rgba(74, 52, 28, .2)"
    paint.fillRect(column * plank, 0, 1.5, height)
  }
}

function paintWallShade(paint: CanvasRenderingContext2D, width: number, height: number) {
  const shade = paint.createLinearGradient(0, 0, 0, height)
  shade.addColorStop(0, "#e9e2d6")
  shade.addColorStop(0.35, "#ffffff")
  shade.addColorStop(0.8, "#f6f1e8")
  shade.addColorStop(1, "#c9c0b2")
  paint.fillStyle = shade
  paint.fillRect(0, 0, width, height)
}

function paintWash(paint: CanvasRenderingContext2D, width: number, height: number) {
  const glow = paint.createRadialGradient(
    width / 2,
    height * 0.42,
    0,
    width / 2,
    height * 0.42,
    width / 2
  )
  glow.addColorStop(0, "rgba(255, 249, 232, .95)")
  glow.addColorStop(0.55, "rgba(255, 249, 232, .4)")
  glow.addColorStop(1, "rgba(255, 249, 232, 0)")
  paint.fillStyle = glow
  paint.fillRect(0, 0, width, height)
}

function paintShop(paint: CanvasRenderingContext2D, width: number, height: number) {
  const room = paint.createLinearGradient(0, 0, 0, height)
  room.addColorStop(0, "#f3e2c4")
  room.addColorStop(1, "#dcc095")
  paint.fillStyle = room
  paint.fillRect(0, 0, width, height)
  const colours = bays.map(({ accent }) => accent)
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 118 + shelf * 98
    let x = 34
    for (let item = 0; x < width - 60; item++) {
      const kind = (shelf * 5 + item * 3) % 4
      const wide = [26, 46, 34, 58][kind]
      const tall = [62, 34, 50, 40][kind]
      paint.globalAlpha = 0.62
      paint.fillStyle = colours[(shelf * 2 + item) % colours.length]
      if (kind === 2) {
        paint.beginPath()
        paint.arc(x + wide / 2, y - wide / 2, wide / 2, 0, Math.PI * 2)
        paint.fill()
      } else paint.fillRect(x, y - tall, wide, tall)
      if (kind === 1) {
        paint.fillStyle = "rgba(255, 250, 240, .78)"
        paint.fillRect(x + 5, y - tall + 5, wide - 10, tall - 10)
      }
      paint.globalAlpha = 1
      x += wide + 16
    }
    paint.fillStyle = "#9a774f"
    paint.fillRect(18, y, width - 36, 6)
  }
  paint.fillStyle = "#7b5d3f"
  paint.fillRect(0, height - 26, width, 26)
  for (const [from, to] of [
    [0, width * 0.3],
    [width, width * 0.7],
  ]) {
    const depth = paint.createLinearGradient(from, 0, to, 0)
    depth.addColorStop(0, "rgba(64, 34, 10, .5)")
    depth.addColorStop(1, "rgba(64, 34, 10, 0)")
    paint.fillStyle = depth
    paint.fillRect(0, 0, width, height)
  }
}

export function createHallStage(host: HTMLElement, keyboard: HTMLElement, events: HallEvents) {
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  const canvas = renderer.domElement
  canvas.style.touchAction = "none"
  host.appendChild(canvas)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(STONE)
  scene.fog = new THREE.Fog(STONE, 20, 52)
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 70)
  camera.rotation.order = "YXZ"
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcdbfa8, 2.5))
  const sun = new THREE.DirectionalLight(0xfff3df, 0.8)
  sun.position.set(-3, 9, 4)
  scene.add(sun)

  const style = getComputedStyle(host)
  const family = (name: string, fallback: string) =>
    `${style.getPropertyValue(name).trim() || fallback}, ${fallback}`
  const display = (size: number) => `500 ${size}px ${family("--font-display", "Georgia, serif")}`
  const body = (size: number, weight = 500) =>
    `${weight} ${size}px ${family("--font-body", "system-ui, sans-serif")}`

  const painted: { texture: THREE.CanvasTexture; paint: () => void }[] = []
  /** A texture drawn in code. Text is drawn again once the page fonts have loaded. */
  function drawn(width: number, height: number, painter: Painter, text = false) {
    const sheet = document.createElement("canvas")
    sheet.width = width
    sheet.height = height
    const texture = new THREE.CanvasTexture(sheet)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    const paint = () => {
      const context = sheet.getContext("2d")
      if (!context) return
      context.clearRect(0, 0, width, height)
      painter(context, width, height)
      texture.needsUpdate = true
    }
    paint()
    if (text) painted.push({ texture, paint })
    return texture
  }

  const shade = drawn(4, 128, paintWallShade)
  const wallMaterial = new THREE.MeshLambertMaterial({ color: "#f4efe6", map: shade })
  const frameMaterial = new THREE.MeshLambertMaterial({ color: "#2b2622" })
  const oakMaterial = new THREE.MeshLambertMaterial({ color: "#9b774c" })
  const ceilingMaterial = new THREE.MeshBasicMaterial({ color: "#e2dbce" })
  const lowCeilingMaterial = new THREE.MeshBasicMaterial({ color: "#d9d1c3" })
  const lightMaterial = new THREE.MeshBasicMaterial({ color: "#fffdf5", fog: false })
  const mullionMaterial = new THREE.MeshBasicMaterial({ color: "#b9b1a2" })
  const washMaterial = new THREE.MeshBasicMaterial({
    map: drawn(128, 128, paintWash),
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  })
  const unit = new THREE.PlaneGeometry(1, 1)
  const unitBox = new THREE.BoxGeometry(1, 1, 1)
  /** Everything a click can land on. */
  const solid: THREE.Object3D[] = []

  function block(
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    z0: number,
    z1: number,
    material: THREE.Material
  ) {
    const mesh = new THREE.Mesh(unitBox, material)
    mesh.scale.set(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0))
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    scene.add(mesh)
    solid.push(mesh)
    return mesh
  }

  function sheet(
    width: number,
    height: number,
    material: THREE.Material,
    parent: THREE.Object3D = scene
  ) {
    const mesh = new THREE.Mesh(unit, material)
    mesh.scale.set(width, height, 1)
    parent.add(mesh)
    return mesh
  }

  function lettering(width: number, height: number, pixels: [number, number], painter: Painter) {
    return sheet(
      width,
      height,
      new THREE.MeshBasicMaterial({
        map: drawn(pixels[0], pixels[1], painter, true),
        transparent: true,
      })
    )
  }

  const length = HALL.front - HALL.back
  const middle = (HALL.front + HALL.back) / 2
  const outer = HALL.half + HALL.bayDepth

  const planks = drawn(256, 512, paintFloor)
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping
  planks.repeat.set((outer * 2) / 1.6, length / 3.2)
  const floor = sheet(outer * 2, length, new THREE.MeshLambertMaterial({ map: planks }))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, 0, middle)
  floor.userData.floor = true
  solid.push(floor)

  const ceiling = sheet(HALL.half * 2, length, ceilingMaterial)
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.set(0, HALL.height, middle)
  const skylight = sheet(3.2, length - 1, lightMaterial)
  skylight.rotation.x = Math.PI / 2
  skylight.position.set(0, HALL.height - 0.01, middle)
  for (let z = HALL.front - 1.5; z > HALL.back; z -= 2.5)
    block(-1.6, 1.6, HALL.height - 0.07, HALL.height - 0.02, z - 0.04, z + 0.04, mullionMaterial)
  for (const x of [-1.6, 1.6])
    block(
      x - 0.04,
      x + 0.04,
      HALL.height - 0.07,
      HALL.height - 0.02,
      HALL.back,
      HALL.front,
      mullionMaterial
    )

  block(-outer, outer, 0, HALL.height, HALL.front, HALL.front + 0.3, wallMaterial)
  block(-outer, outer, 0, HALL.height, HALL.back - 0.3, HALL.back, wallMaterial)

  for (const side of [-1, 1]) {
    const row = bays.filter((bay) => bay.side === side)
    const edges = [HALL.front, ...row.flatMap(({ z0, z1 }) => [z1, z0]), HALL.back]
    for (let index = 0; index < edges.length; index += 2)
      block(
        side * HALL.half,
        side * outer,
        0,
        HALL.height,
        edges[index + 1],
        edges[index],
        wallMaterial
      )
  }

  for (const bay of bays) {
    const { side, z0, z1, accent, soft } = bay
    const centre = (z0 + z1) / 2
    block(
      side * HALL.half,
      side * (HALL.half + 0.35),
      HALL.bayHeight,
      HALL.height,
      z0,
      z1,
      wallMaterial
    )
    const tint = new THREE.Color(soft).lerp(new THREE.Color(accent), 0.14)
    block(
      side * outer,
      side * (outer + 0.3),
      0,
      HALL.bayHeight,
      z0,
      z1,
      new THREE.MeshLambertMaterial({ color: tint, map: shade })
    )
    const low = sheet(HALL.bayDepth - 0.35, HALL.bayWidth, lowCeilingMaterial)
    low.rotation.x = Math.PI / 2
    low.position.set(side * (HALL.half + 0.35 + (HALL.bayDepth - 0.35) / 2), HALL.bayHeight, centre)
    const track = sheet(0.3, HALL.bayWidth - 1.4, lightMaterial)
    track.rotation.x = Math.PI / 2
    track.position.set(side * (outer - 1.5), HALL.bayHeight - 0.01, centre)
    const inlay = sheet(0.1, HALL.bayWidth, new THREE.MeshBasicMaterial({ color: accent }))
    inlay.rotation.x = -Math.PI / 2
    inlay.position.set(side * (HALL.half + 0.05), 0.004, centre)

    const name = lettering(6.2, 1.07, [1024, 176], (paint, width, height) => {
      paint.textBaseline = "middle"
      const size = fitText(paint, bay.name, width - 120, 92, display)
      const text = paint.measureText(bay.name).width
      const left = (width - text - 58) / 2
      paint.fillStyle = accent
      paint.fillRect(left, height * 0.4 - 17, 34, 34)
      paint.fillStyle = INK
      paint.fillText(bay.name, left + 58, height * 0.4 + size * 0.04)
      paint.font = body(27)
      paint.fillStyle = "#6b645b"
      paint.textAlign = "center"
      paint.fillText(bay.nameEn, width / 2, height * 0.86)
      paint.textAlign = "left"
    })
    name.rotation.y = (-side * Math.PI) / 2
    name.position.set(side * (HALL.half - 0.012), (HALL.bayHeight + HALL.height) / 2, centre)
  }

  for (const bench of benches) {
    const z = (bench.z0 + bench.z1) / 2
    block(bench.x0, bench.x1, 0.4, 0.48, bench.z0, bench.z1, oakMaterial)
    for (const end of [-0.78, 0.78])
      block(bench.x0 + 0.06, bench.x1 - 0.06, 0, 0.4, z + end - 0.03, z + end + 0.03, frameMaterial)
  }

  const welcome = lettering(7, 2.4, [1024, 352], (paint, width) => {
    paint.textAlign = "center"
    paint.fillStyle = INK
    paint.font = display(132)
    paint.fillText("Sảnh Sota", width / 2, 150)
    paint.font = body(31)
    paint.fillStyle = "#57504a"
    wrapText(
      paint,
      "Sáu bảo tàng Smithsonian dưới một mái nhà. Mười tám hiện vật đang chờ ở phía sau lưng bạn.",
      width - 160
    ).forEach((line, index) => paint.fillText(line, width / 2, 232 + index * 44))
  })
  welcome.rotation.y = Math.PI
  welcome.position.set(0, 2.7, HALL.front - 0.012)

  const hung = stops
    .filter((stop) => stop.bay >= 0)
    .map((stop): Hung => {
      const group = new THREE.Group()
      group.position.set(...stop.at)
      group.rotation.y = stop.yaw
      scene.add(group)
      const wash = sheet(stop.max.w + 2, stop.max.h + 2.2, washMaterial, group)
      wash.position.set(0, 0.25, 0.012)
      const frame = new THREE.Mesh(unitBox, frameMaterial)
      frame.position.z = 0.045
      const picture = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ color: "#d8d0c2" }))
      picture.position.z = 0.083
      const label = sheet(
        0.56,
        0.3,
        new THREE.MeshBasicMaterial({
          map: drawn(
            336,
            180,
            (paint, width, height) => {
              paint.fillStyle = "#fbf8f1"
              paint.fillRect(0, 0, width, height)
              paint.strokeStyle = "rgba(28, 25, 23, .2)"
              paint.strokeRect(1, 1, width - 2, height - 2)
              paint.fillStyle = INK
              paint.font = body(25, 650)
              const lines = wrapText(paint, stop.name, width - 40).slice(0, 3)
              lines.forEach((line, index) => paint.fillText(line, 20, 44 + index * 31))
              paint.font = body(20)
              paint.fillStyle = "#6b645b"
              paint.fillText(stop.year, 20, Math.min(height - 20, 54 + lines.length * 31))
            },
            true
          ),
        }),
        group
      )
      group.add(frame, picture)
      for (const part of [frame, picture, label]) {
        part.userData.stop = stop.id
        solid.push(part)
      }
      const item = { stop, picture, frame, label, asked: false }
      fit(item, 4 / 3)
      return item
    })

  /** Sizes a frame to its picture, inside the room the wall allows. */
  function fit({ stop, picture, frame, label }: Hung, aspect: number) {
    const width = Math.min(stop.max.w, stop.max.h * aspect)
    const height = width / aspect
    picture.scale.set(width, height, 1)
    frame.scale.set(width + 0.16, height + 0.16, 0.07)
    label.position.set(width / 2 + 0.5, -height / 2 + 0.15, 0.014)
  }

  const door = new THREE.Group()
  door.position.set(0, 0, HALL.back)
  scene.add(door)
  const shop = sheet(
    2.6,
    3.2,
    new THREE.MeshBasicMaterial({ map: drawn(416, 512, paintShop) }),
    door
  )
  shop.position.set(0, 1.6, 0.02)
  shop.userData.stop = SHOP_STOP
  solid.push(shop)
  for (const [x, y, wide, tall] of [
    [-1.37, 1.64, 0.14, 3.42],
    [1.37, 1.64, 0.14, 3.42],
    [0, 3.28, 2.88, 0.14],
  ]) {
    const jamb = new THREE.Mesh(unitBox, frameMaterial)
    jamb.scale.set(wide, tall, 0.12)
    jamb.position.set(x, y, 0.06)
    door.add(jamb)
  }
  const sign = lettering(4.2, 0.62, [1024, 152], (paint, width, height) => {
    paint.textAlign = "center"
    paint.textBaseline = "middle"
    paint.fillStyle = INK
    paint.font = display(96)
    paint.fillText("Cửa hàng lưu niệm", width / 2, height / 2)
  })
  sign.position.set(0, 3.9, HALL.back + 0.012)

  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.27, 40),
    new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false })
  )
  marker.rotation.x = -Math.PI / 2
  marker.position.y = 0.012
  scene.add(marker)

  document.fonts?.ready.then(() => {
    if (disposed) return
    for (const { paint } of painted) paint()
    dirty = true
  })

  const loader = new THREE.TextureLoader()
  function loadNearby() {
    for (const item of hung) {
      if (item.asked || Math.abs(item.stop.at[2] - position.z) > 15) continue
      item.asked = true
      loader.load(item.stop.image, (texture) => {
        if (disposed) return texture.dispose()
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
        item.picture.material.map = texture
        item.picture.material.color.set("#ffffff")
        item.picture.material.needsUpdate = true
        fit(item, texture.image.width / texture.image.height)
        dirty = true
      })
    }
  }

  let position: Point = { ...HALL.start }
  let yaw = 0
  let pitch = 0
  let path: Point[] = []
  /** Direction to face once the walk ends. */
  let settle: number | undefined
  let held = 0
  let stirred = true
  let dirty = true
  let disposed = false
  let frame = 0
  let lastTime = 0
  let region = -2
  let focus: string | null | undefined
  let markerLife = 0
  /** How far the picture has moved out from under its label: 0 centred, 1 fully aside. */
  let aside = 0
  const view = { width: 0, height: 0 }
  const keys = new Set<string>()
  let press: { id: number; x: number; y: number; travel: number } | undefined

  function takeOver() {
    path = []
    settle = undefined
  }

  function arrive(point: Point, facing?: number) {
    if (calm) {
      position = { ...point }
      if (facing !== undefined) yaw = facing
      pitch = 0
      takeOver()
    } else {
      path = route(position, point)
      settle = facing
    }
    stirred = true
  }

  function walkTo(id: string) {
    const stop = stopById(id)
    if (stop) arrive(stop.stand, stop.yaw)
  }

  function goTo(point: Point) {
    if (!canStand(point)) return
    arrive(point)
    marker.position.set(point.x, 0.012, point.z)
    markerLife = 1
  }

  const pointer = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  function hit(event: PointerEvent) {
    const box = canvas.getBoundingClientRect()
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      -((event.clientY - box.top) / box.height) * 2 + 1
    )
    ray.setFromCamera(pointer, camera)
    return ray.intersectObjects(solid, false)[0]
  }

  function onPointerDown(event: PointerEvent) {
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, travel: 0 }
    canvas.setPointerCapture?.(event.pointerId)
  }

  function onPointerMove(event: PointerEvent) {
    if (!press || press.id !== event.pointerId) {
      if (event.pointerType === "mouse") {
        const target = hit(event)?.object.userData
        canvas.style.cursor = target?.stop ? "pointer" : target?.floor ? "crosshair" : "grab"
      }
      return
    }
    const dx = event.clientX - press.x
    const dy = event.clientY - press.y
    press.x = event.clientX
    press.y = event.clientY
    press.travel += Math.abs(dx) + Math.abs(dy)
    if (press.travel < 6) return
    takeOver()
    yaw += dx * LOOK
    pitch = clamp(pitch + dy * LOOK, -0.55, 0.55)
    stirred = true
  }

  function onPointerUp(event: PointerEvent) {
    if (!press || press.id !== event.pointerId) return
    const tapped = press.travel < 6
    press = undefined
    if (!tapped) return
    const target = hit(event)
    if (!target) return
    if (target.object.userData.stop) walkTo(target.object.userData.stop)
    else if (target.object.userData.floor) goTo({ x: target.point.x, z: target.point.z })
  }

  function onPointerCancel() {
    press = undefined
  }

  function onWheel(event: WheelEvent) {
    event.preventDefault()
    const stride = clamp(-event.deltaY * 0.004, -1.2, 1.2)
    takeOver()
    position = slide(position, {
      x: position.x - Math.sin(yaw) * stride,
      z: position.z - Math.cos(yaw) * stride,
    })
    stirred = true
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!KEYS[event.code] || event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    keys.add(event.code)
  }

  function onKeyUp(event: KeyboardEvent) {
    keys.delete(event.code)
  }

  function onBlur() {
    keys.clear()
    held = 0
  }

  function onContextLost(event: Event) {
    event.preventDefault()
    events.onLost()
  }

  canvas.addEventListener("pointerdown", onPointerDown)
  canvas.addEventListener("pointermove", onPointerMove)
  canvas.addEventListener("pointerup", onPointerUp)
  canvas.addEventListener("pointercancel", onPointerCancel)
  canvas.addEventListener("wheel", onWheel, { passive: false })
  canvas.addEventListener("webglcontextlost", onContextLost)
  keyboard.addEventListener("keydown", onKeyDown)
  keyboard.addEventListener("keyup", onKeyUp)
  window.addEventListener("blur", onBlur)

  const sizes = new ResizeObserver(() => {
    const width = host.clientWidth
    const height = host.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    view.width = width
    view.height = height
    camera.aspect = width / height
    // A tall phone screen needs a wider lens to take in a whole picture.
    camera.fov = clamp(
      THREE.MathUtils.radToDeg(
        2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(27)) / camera.aspect)
      ),
      60,
      96
    )
    // The next step lays the picture aside again for the new size.
    aside = 0
    camera.clearViewOffset()
    camera.updateProjectionMatrix()
    dirty = true
  })
  sizes.observe(host)

  function step(seconds: number) {
    let forward = held
    let sideways = 0
    let turn = 0
    for (const code of keys) {
      forward += KEYS[code][0]
      sideways += KEYS[code][1]
      turn += KEYS[code][2]
    }
    if (forward || sideways || turn) {
      takeOver()
      yaw += turn * TURN * seconds
      const reach = Math.hypot(forward, sideways) || 1
      const pace = (WALK * seconds) / reach
      position = slide(position, {
        x: position.x + (-Math.sin(yaw) * forward + Math.cos(yaw) * sideways) * pace,
        z: position.z + (-Math.cos(yaw) * forward - Math.sin(yaw) * sideways) * pace,
      })
      stirred = true
    } else if (path.length) {
      const next = path[0]
      const dx = next.x - position.x
      const dz = next.z - position.z
      const distance = Math.hypot(dx, dz)
      const last = path.length === 1
      const pace = STROLL * seconds * (last ? clamp(distance / 1.2, 0.3, 1) : 1)
      if (distance <= pace) {
        position = { ...next }
        path.shift()
      } else {
        position = {
          x: position.x + (dx / distance) * pace,
          z: position.z + (dz / distance) * pace,
        }
      }
      const heading = distance > 0.08 ? Math.atan2(-dx, -dz) : yaw
      yaw = turnToward(
        yaw,
        last && settle !== undefined && distance < 1.7 ? settle : heading,
        seconds * 4.5
      )
      pitch += (0 - pitch) * Math.min(1, seconds * 4)
      stirred = true
    } else if (settle !== undefined) {
      yaw = turnToward(yaw, settle, seconds * 5)
      pitch += (0 - pitch) * Math.min(1, seconds * 5)
      if (Math.abs(Math.atan2(Math.sin(settle - yaw), Math.cos(settle - yaw))) < 0.004) {
        yaw = settle
        settle = undefined
      }
      stirred = true
    }
    const room = focus ? 1 : 0
    if (Math.abs(room - aside) > 0.002) {
      aside = calm ? room : aside + (room - aside) * Math.min(1, seconds * 4)
      if (Math.abs(room - aside) <= 0.002) aside = room
      // The label sits to the right on a wide screen and below on a phone held upright.
      const right = view.width > view.height * 1.25 ? 0.12 * view.width : 0
      const below = view.height > view.width * 1.15 ? 0.16 * view.height : 0
      if (aside && (right || below))
        camera.setViewOffset(
          view.width,
          view.height,
          aside * right,
          aside * below,
          view.width,
          view.height
        )
      else camera.clearViewOffset()
      dirty = true
    }
    if (markerLife > 0) {
      markerLife = Math.max(0, markerLife - seconds * 1.3)
      marker.material.opacity = markerLife * 0.7
      marker.scale.setScalar(1.5 - markerLife * 0.5)
      dirty = true
    }
  }

  function report() {
    const here = regionOf(position)
    if (here !== region) {
      region = here
      events.onArea(here)
    }
    // The label stays away while the hall walks the visitor past other works.
    const seen = path.length ? null : stopInView(position, yaw)
    if (seen !== focus) {
      focus = seen
      events.onFocus(seen)
    }
    events.onMove(position.x, position.z, yaw)
    loadNearby()
  }

  function tick(time: number) {
    frame = requestAnimationFrame(tick)
    step(Math.min(0.05, (time - lastTime) / 1000 || 0))
    lastTime = time
    if (stirred) {
      stirred = false
      dirty = true
      report()
    }
    if (!dirty) return
    dirty = false
    camera.position.set(position.x, HALL.eye, position.z)
    camera.rotation.set(pitch, yaw, 0)
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(tick)

  return {
    walkTo,
    /** Walks forward (1) or back (-1) for as long as a button is held. 0 stops. */
    hold(direction: number) {
      held = direction
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      sizes.disconnect()
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerup", onPointerUp)
      canvas.removeEventListener("pointercancel", onPointerCancel)
      canvas.removeEventListener("wheel", onWheel)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      keyboard.removeEventListener("keydown", onKeyDown)
      keyboard.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", onBlur)
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      scene.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return
        geometries.add(part.geometry)
        materials.add(part.material)
      })
      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) {
        for (const value of Object.values(material))
          if (value instanceof THREE.Texture) value.dispose()
        material.dispose()
      }
      renderer.dispose()
      canvas.remove()
    },
  }
}
