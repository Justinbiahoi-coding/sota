import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import type { HotspotPosition, ModelExhibit } from "./types"

export type Study = {
  object: THREE.Object3D
  /** The study brings its own sun, so the gallery lights step back. */
  sunlit?: boolean
  /** Applies a control by its id. */
  set(id: string, value: number | string): void
  /** Advances a living model. Returns false once it has come to rest. */
  tick?(seconds: number): boolean
  /** The visitor touched the model itself. */
  poke?(object: THREE.Object3D, point: THREE.Vector3): void
}

type View = {
  pivot: THREE.Group
  parts: THREE.Object3D[]
  center: THREE.Vector3
  radius: number
  exhibit: ModelExhibit
  study?: Study
}

const CLAY = new THREE.Color("#cfc5b6")

function eachMesh(object: THREE.Object3D, visit: (mesh: THREE.Mesh) => void) {
  object.traverse((part) => {
    if (part instanceof THREE.Mesh) visit(part)
  })
}

function materialsOf(mesh: THREE.Mesh): THREE.Material[] {
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material]
}

function disposeObject(object: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()
  eachMesh(object, (mesh) => {
    geometries.add(mesh.geometry)
    const original = mesh.userData.original as THREE.Material | undefined
    for (const material of original ? [original, ...materialsOf(mesh)] : materialsOf(mesh)) {
      materials.add(material)
      for (const value of Object.values(material))
        if (value instanceof THREE.Texture) textures.add(value)
    }
  })
  for (const item of geometries) item.dispose()
  for (const item of materials) item.dispose()
  for (const item of textures) {
    if (typeof ImageBitmap !== "undefined" && item.image instanceof ImageBitmap) item.image.close()
    item.dispose()
  }
}

function contactShadow() {
  const size = 128
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const paint = canvas.getContext("2d")
  if (paint) {
    const fade = paint.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    fade.addColorStop(0, "rgba(0,0,0,.62)")
    fade.addColorStop(0.45, "rgba(0,0,0,.28)")
    fade.addColorStop(1, "rgba(0,0,0,0)")
    paint.fillStyle = fade
    paint.fillRect(0, 0, size, size)
  }
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
    })
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.renderOrder = -1
  return shadow
}

export function createModelStage(
  host: HTMLDivElement,
  events: {
    onContextLost: () => void
    onHotspots?: (positions: HotspotPosition[]) => void
  }
) {
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100)
  scene.add(camera)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enablePan = false
  controls.rotateSpeed = 0.64
  controls.autoRotateSpeed = 0.8
  controls.enableDamping = !calm
  controls.dampingFactor = 0.09
  // A finger moving up or down still scrolls the page; sideways turns the object.
  renderer.domElement.style.touchAction = "pan-y"

  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, 0.08)
  room.dispose()
  pmrem.dispose()
  scene.environment = environment.texture
  const keyLight = new THREE.DirectionalLight(0xffe0b9, 1.9)
  keyLight.position.set(3, 7, 5)
  const fillLight = new THREE.DirectionalLight(0xa1c7ff, 1.5)
  fillLight.position.set(-5, 2, -4)
  const skyLight = new THREE.HemisphereLight(0xf9f2df, 0x557498, 1.15)
  const rakeLight = new THREE.DirectionalLight(0xfff0da, 0)
  scene.add(keyLight, fillLight, skyLight, rakeLight, rakeLight.target)

  const draco = new DRACOLoader().setDecoderPath("/air-space/draco/").setWorkerLimit(2)
  const loader = new GLTFLoader().setDRACOLoader(draco)

  let main: View | undefined
  let other: View | undefined
  let raking = false
  let rakeAngle = Math.PI * 0.85
  let clay = false
  let disposed = false
  let visible = false
  let frame = 0
  let lastTime = 0
  let awakeUntil = 0
  let flight:
    | { from: [THREE.Vector3, THREE.Vector3]; to: [THREE.Vector3, THREE.Vector3]; time: number }
    | undefined

  const right = new THREE.Vector3()
  const up = new THREE.Vector3()
  const toward = new THREE.Vector3()
  const spot = new THREE.Vector3()
  const facing = new THREE.Vector3()

  function aimRakeLight() {
    camera.matrixWorld.extractBasis(right, up, toward)
    rakeLight.position
      .copy(controls.target)
      .addScaledVector(right, Math.cos(rakeAngle) * 6)
      .addScaledVector(up, Math.sin(rakeAngle) * 6)
      .addScaledVector(toward, 1.7)
    rakeLight.target.position.copy(controls.target)
  }

  function projectHotspots() {
    if (!events.onHotspots || !main?.exhibit.hotspots?.length) return
    const { clientWidth: width, clientHeight: height } = host
    const { pivot, center, parts } = main
    events.onHotspots(
      main.exhibit.hotspots.map(({ at, from, part }) => {
        spot.set(...at).sub(center)
        if (part !== undefined && parts[part]) spot.add(parts[part].position)
        pivot.localToWorld(spot)
        facing.set(...from).transformDirection(pivot.matrixWorld)
        const seen = !other && facing.dot(toward.copy(camera.position).sub(spot).normalize()) > 0.12
        spot.project(camera)
        return { x: ((spot.x + 1) / 2) * width, y: ((1 - spot.y) / 2) * height, visible: seen }
      })
    )
  }

  function render() {
    const { clientWidth: width, clientHeight: height } = host
    if (disposed || !width || !height) return
    camera.updateMatrixWorld()
    if (raking) aimRakeLight()
    if (main && other) {
      renderer.setScissorTest(true)
      for (const [view, hidden, left] of [
        [main, other, 0],
        [other, main, width / 2],
      ] as const) {
        view.pivot.visible = true
        hidden.pivot.visible = false
        renderer.setViewport(left, 0, width / 2, height)
        renderer.setScissor(left, 0, width / 2, height)
        renderer.render(scene, camera)
      }
      main.pivot.visible = true
      renderer.setScissorTest(false)
    } else {
      renderer.setViewport(0, 0, width, height)
      renderer.render(scene, camera)
    }
    projectHotspots()
  }

  function framedDistance() {
    const halfAngle = THREE.MathUtils.degToRad(camera.fov / 2)
    const halfWidth = Math.atan(Math.tan(halfAngle) * camera.aspect)
    return 1.02 / Math.sin(Math.min(halfAngle, halfWidth))
  }

  function home() {
    const angle = main?.exhibit.viewingAngle ?? [1, 0.6, 1.4]
    return new THREE.Vector3(...angle).setLength(
      framedDistance() * (other ? 1 : (main?.exhibit.closeness ?? 1))
    )
  }

  function limitZoom() {
    controls.minDistance = 0.5
    controls.maxDistance = framedDistance() * 2.25
  }

  function flyTo(position: THREE.Vector3, target: THREE.Vector3) {
    if (calm) {
      camera.position.copy(position)
      controls.target.copy(target)
      controls.update()
      render()
      return
    }
    flight = {
      from: [camera.position.clone(), controls.target.clone()],
      to: [position, target],
      time: 0,
    }
    wake()
  }

  function animate(time: number) {
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 1 / 60
    lastTime = time
    let busy = controls.autoRotate || time < awakeUntil
    if (flight) {
      flight.time = Math.min(flight.time + delta / 0.85, 1)
      const ease = 1 - (1 - flight.time) ** 3
      // Travelling on a sphere keeps the camera outside the object on long flights.
      const distance = THREE.MathUtils.lerp(flight.from[0].length(), flight.to[0].length(), ease)
      camera.position.copy(flight.from[0]).lerp(flight.to[0], ease).setLength(distance)
      controls.target.copy(flight.from[1]).lerp(flight.to[1], ease)
      if (flight.time === 1) flight = undefined
      busy = true
    }
    if (main?.study?.tick?.(delta)) busy = true
    controls.update(delta)
    render()
    frame = busy && visible && !document.hidden ? requestAnimationFrame(animate) : 0
  }

  function start() {
    if (frame || disposed || !visible || document.hidden) return
    lastTime = 0
    frame = requestAnimationFrame(animate)
  }

  function wake() {
    awakeUntil = performance.now() + 900
    start()
  }

  function resize() {
    if (!host.clientWidth || !host.clientHeight) return
    const before = framedDistance()
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    camera.aspect = ((other ? 0.5 : 1) * host.clientWidth) / host.clientHeight
    camera.updateProjectionMatrix()
    limitZoom()
    camera.position
      .sub(controls.target)
      .multiplyScalar(framedDistance() / before)
      .add(controls.target)
    controls.update()
    render()
  }

  function paint(view: View) {
    eachMesh(view.pivot, (mesh) => {
      if (mesh.userData.fixed || Array.isArray(mesh.material)) return
      const original = (mesh.userData.original ?? mesh.material) as THREE.Material
      if (clay && !mesh.userData.original) {
        const plain = new THREE.MeshStandardMaterial({
          color: CLAY,
          roughness: 0.88,
          metalness: 0,
          side: original.side,
        })
        if (original instanceof THREE.MeshStandardMaterial) {
          plain.normalMap = original.normalMap
          plain.normalScale.copy(original.normalScale)
          plain.aoMap = original.aoMap
        }
        mesh.userData.original = original
        mesh.material = plain
      } else if (!clay && mesh.userData.original) {
        ;(mesh.material as THREE.Material).dispose()
        mesh.material = original
        mesh.userData.original = undefined
      }
    })
  }

  function light() {
    const sunlit = Boolean(main?.study?.sunlit)
    scene.environmentIntensity = raking ? 0.14 : sunlit ? 0.34 : 0.87
    keyLight.intensity = raking || sunlit ? 0 : 1.9
    fillLight.intensity = raking ? 0 : sunlit ? 0.25 : 1.5
    skyLight.intensity = raking ? 0.2 : sunlit ? 0.55 : 1.15
    rakeLight.intensity = raking ? 6.2 : 0
  }

  function remove(view: View | undefined) {
    if (!view) return
    scene.remove(view.pivot)
    disposeObject(view.pivot)
  }

  async function build(exhibit: ModelExhibit, signal: AbortSignal): Promise<View | undefined> {
    const content = new THREE.Group()
    const parts: THREE.Object3D[] = []
    let study: Study | undefined
    if (exhibit.study) {
      const { createStudy } = await import("./studies")
      if (signal.aborted || disposed) return
      study = createStudy(exhibit.study)
      for (const control of exhibit.controls ?? []) study.set(control.id, control.value)
      content.add(study.object)
    } else {
      const pending = await Promise.allSettled(
        exhibit.files.map(async (file) => {
          const response = await fetch(file, { signal })
          if (!response.ok) throw new Error("Model download failed")
          const buffer = await response.arrayBuffer()
          if (signal.aborted || disposed) throw new DOMException("Aborted", "AbortError")
          return (await loader.parseAsync(buffer, "")).scene
        })
      )
      for (const item of pending) {
        if (item.status !== "fulfilled") continue
        const part = new THREE.Group()
        part.add(item.value)
        parts.push(part)
        content.add(part)
      }
      if (signal.aborted || disposed || parts.length < exhibit.files.length) {
        disposeObject(content)
        if (!signal.aborted && !disposed) throw new Error("Model unavailable")
        return
      }
    }

    const pivot = new THREE.Group()
    const bounds = new THREE.Box3().setFromObject(content, true)
    const center = bounds.getCenter(new THREE.Vector3())
    const size = bounds.getSize(new THREE.Vector3())
    const radius = Math.max(size.length() / 2, 0.001)
    content.position.copy(center).negate()
    pivot.add(content)
    if (exhibit.standUpright) {
      if (size.x > size.y && size.x > size.z) pivot.rotation.z = Math.PI / 2
      else if (size.z > size.y) pivot.rotation.x = Math.PI / 2
    }
    if (exhibit.grounded) {
      const shadow = contactShadow()
      shadow.userData.fixed = true
      shadow.scale.set(size.x * 1.55, size.z * 1.7, 1)
      shadow.position.y = -size.y / 2 - radius * 0.004
      pivot.add(shadow)
    }
    pivot.scale.setScalar(1 / radius)
    return { pivot, parts, center, radius, exhibit, study }
  }

  function applyControl(view: View, id: string, value: number | string) {
    const control = view.exhibit.controls?.find((item) => item.id === id)
    if (control?.kind === "range" && control.move && typeof value === "number") {
      const amount = (value - control.min) / (control.max - control.min)
      view.parts[control.move.file]?.position.set(...control.move.offset).multiplyScalar(amount)
    } else view.study?.set(id, value)
  }

  function contextLost(event: Event) {
    event.preventDefault()
    events.onContextLost()
  }

  // The page keeps scrolling until the visitor has chosen the model.
  function wheel(event: WheelEvent) {
    const chosen =
      event.ctrlKey ||
      host.contains(document.activeElement) ||
      document.fullscreenElement?.contains(host)
    if (!chosen) event.stopPropagation()
  }

  const ray = new THREE.Raycaster()
  let pressed: { x: number; y: number } | undefined
  function pointerDown(event: PointerEvent) {
    pressed = { x: event.clientX, y: event.clientY }
  }
  function pointerUp(event: PointerEvent) {
    const study = main?.study
    if (
      !pressed ||
      !study?.poke ||
      Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 6
    )
      return
    const box = host.getBoundingClientRect()
    ray.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2
      ),
      camera
    )
    const [hit] = ray.intersectObject(study.object, true)
    if (hit) study.poke(hit.object, hit.point)
    wake()
  }

  function visibilityChanged() {
    cancelAnimationFrame(frame)
    frame = 0
    start()
  }

  const sizing = new ResizeObserver(resize)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    visibilityChanged()
  })
  sizing.observe(host)
  visibility.observe(host)
  document.addEventListener("visibilitychange", visibilityChanged)
  host.addEventListener("wheel", wheel, { capture: true, passive: true })
  renderer.domElement.addEventListener("webglcontextlost", contextLost)
  renderer.domElement.addEventListener("pointerdown", pointerDown)
  renderer.domElement.addEventListener("pointerup", pointerUp)
  controls.addEventListener("start", () => {
    flight = undefined
    wake()
  })
  controls.addEventListener("change", wake)
  light()
  camera.position.copy(home())
  resize()

  return {
    async load(exhibit: ModelExhibit, signal: AbortSignal) {
      const next = await build(exhibit, signal)
      if (!next) return
      if (signal.aborted || disposed) {
        disposeObject(next.pivot)
        return
      }
      flight = undefined
      remove(main)
      remove(other)
      other = undefined
      main = next
      scene.add(next.pivot)
      renderer.shadowMap.enabled = Boolean(next.study)
      renderer.toneMappingExposure = exhibit.exposure ?? 1
      controls.maxAzimuthAngle = exhibit.relief ? 1.15 : Number.POSITIVE_INFINITY
      controls.minAzimuthAngle = -controls.maxAzimuthAngle
      light()
      paint(next)
      resize()
      controls.target.set(0, 0, 0)
      camera.position.copy(home())
      controls.update()
      render()
      wake()
    },
    /** Places a second object beside the first. Both keep their true relative size. */
    async compare(exhibit: ModelExhibit | null, signal: AbortSignal) {
      const next = exhibit ? await build(exhibit, signal) : undefined
      if (signal.aborted || disposed || !main) {
        if (next) disposeObject(next.pivot)
        return
      }
      remove(other)
      other = next
      const radius = Math.max(main.radius, next?.radius ?? 0)
      main.pivot.scale.setScalar(1 / radius)
      if (next) {
        next.pivot.scale.setScalar(1 / radius)
        scene.add(next.pivot)
        paint(next)
      }
      flight = undefined
      controls.target.set(0, 0, 0)
      resize()
      camera.position.copy(home())
      controls.update()
      render()
    },
    focus(index: number) {
      const hotspot = main?.exhibit.hotspots?.[index]
      if (!main || !hotspot) return
      const point = new THREE.Vector3(...hotspot.at).sub(main.center)
      if (hotspot.part !== undefined && main.parts[hotspot.part])
        point.add(main.parts[hotspot.part].position)
      main.pivot.localToWorld(point)
      const normal = new THREE.Vector3(...hotspot.from).transformDirection(main.pivot.matrixWorld)
      // Never look from straight above or below, where the horizon flips.
      normal.y = THREE.MathUtils.clamp(normal.y, -0.5, 0.72)
      const position = point.clone().addScaledVector(normal.normalize(), framedDistance() * 0.48)
      flyTo(position, point.multiplyScalar(0.72))
    },
    orbit(turn: number, tilt = 0) {
      flight = undefined
      const spherical = new THREE.Spherical().setFromVector3(camera.position.sub(controls.target))
      spherical.theta += turn
      spherical.phi = THREE.MathUtils.clamp(spherical.phi + tilt, 0.08, Math.PI - 0.08)
      camera.position.setFromSpherical(spherical).add(controls.target)
      controls.update()
      render()
    },
    zoom(factor: number) {
      flight = undefined
      const offset = camera.position.clone().sub(controls.target)
      offset.setLength(
        THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance)
      )
      camera.position.copy(controls.target).add(offset)
      controls.update()
      render()
    },
    spin(spinning: boolean) {
      controls.autoRotate = spinning
      start()
    },
    rake(on: boolean, angle = rakeAngle) {
      raking = on
      rakeAngle = angle
      light()
      render()
    },
    clay(on: boolean) {
      clay = on
      if (main) paint(main)
      if (other) paint(other)
      render()
    },
    control(id: string, value: number | string) {
      if (!main) return
      applyControl(main, id, value)
      render()
      wake()
    },
    reset() {
      flyTo(home(), new THREE.Vector3())
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      sizing.disconnect()
      visibility.disconnect()
      document.removeEventListener("visibilitychange", visibilityChanged)
      host.removeEventListener("wheel", wheel, { capture: true })
      renderer.domElement.removeEventListener("webglcontextlost", contextLost)
      renderer.domElement.removeEventListener("pointerdown", pointerDown)
      renderer.domElement.removeEventListener("pointerup", pointerUp)
      controls.dispose()
      draco.dispose()
      remove(main)
      remove(other)
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}

export type ModelStage = ReturnType<typeof createModelStage>
