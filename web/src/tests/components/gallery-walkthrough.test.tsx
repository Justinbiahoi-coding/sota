import { GalleryWalkthroughHero } from "@/components/home/intro/gallery-walkthrough-hero"
// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"

const graphics = vi.hoisted(() => ({ draw: vi.fn(), dispose: vi.fn(), fail: false }))

vi.mock("three", async (importOriginal) => {
  const three = await importOriginal<typeof import("three")>()
  return {
    ...three,
    WebGLRenderer: class {
      shadowMap = {}
      setPixelRatio = vi.fn()
      setSize = vi.fn()
      render = graphics.draw
      dispose = graphics.dispose
      constructor() {
        if (graphics.fail) throw new Error("WebGL unavailable")
      }
    },
    TextureLoader: class {
      load() {
        return new three.Texture()
      }
    },
  }
})

vi.mock("three/examples/jsm/loaders/GLTFLoader.js", async () => {
  const { Group, BoxGeometry, Mesh, MeshStandardMaterial } = await import("three")
  return {
    GLTFLoader: class {
      load(_path: string, receive: (model: { scene: InstanceType<typeof Group> }) => void) {
        const scene = new Group()
        for (const name of ["Wall_Far_Left", "Ceiling", "Floor"]) {
          const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial())
          mesh.name = name
          scene.add(mesh)
        }
        receive({ scene })
      }
    },
  }
})

vi.mock("three/examples/jsm/lights/RectAreaLightUniformsLib.js", () => ({
  RectAreaLightUniformsLib: { init: vi.fn() },
}))

afterEach(() => {
  cleanup()
  graphics.fail = false
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it("advances the gallery on scroll, pauses offstage and releases renderer resources", async () => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: false }))
  )
  let drawFrame: FrameRequestCallback | undefined
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
    drawFrame = frame
    return 1
  })
  let visibility: IntersectionObserverCallback | undefined
  const observer = { observe: vi.fn(), disconnect: vi.fn() }
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = observer.observe
      disconnect = observer.disconnect
      constructor(callback: IntersectionObserverCallback) {
        visibility ??= callback
      }
    }
  )
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    }
  )
  const clearRect = vi.fn()
  const fill = vi.fn()
  const path = () => {}
  const context = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect,
    fill,
    scale: path,
    save: path,
    restore: path,
    translate: path,
    rotate: path,
    ellipse: path,
    beginPath: path,
    closePath: path,
    moveTo: path,
    lineTo: path,
    stroke: path,
    arc: path,
    quadraticCurveTo: path,
    bezierCurveTo: path,
  } as unknown as CanvasRenderingContext2D)
  const onExit = vi.fn()
  const { container, unmount } = render(<GalleryWalkthroughHero onExit={onExit} />)
  expect(screen.getByRole("status")).toHaveTextContent("Đang chuẩn bị phòng tranh")
  const stage = container.querySelector<HTMLElement>(".gallery-stage")!
  const journey = container.querySelector<HTMLElement>(".gallery-journey")!
  Object.defineProperty(journey, "offsetHeight", { value: 1800 })
  Object.defineProperty(stage, "offsetHeight", { value: 800 })
  const bounds = vi.spyOn(journey, "getBoundingClientRect")
  bounds.mockReturnValue({ top: 0 } as DOMRect)
  await waitFor(() => expect(graphics.draw).toHaveBeenCalled())
  await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument(), {
    timeout: 2000,
  })

  bounds.mockReturnValue({ top: -1100 } as DOMRect)
  fireEvent.scroll(window)
  expect(stage.style.getPropertyValue("--journey-progress")).toBe("1")
  act(() => {
    for (let index = 0; index < 85; index++) drawFrame?.(index * 16)
  })
  expect(screen.getByRole("link", { name: /Xem danh sách bảo tàng/ })).toHaveAttribute(
    "href",
    "#danh-ba"
  )
  expect(context).not.toHaveBeenCalled()

  visibility?.(
    [{ isIntersecting: false } as IntersectionObserverEntry],
    observer as unknown as IntersectionObserver
  )
  const frames = graphics.draw.mock.calls.length
  drawFrame?.(1400)
  expect(graphics.draw).toHaveBeenCalledTimes(frames)
  visibility?.(
    [{ isIntersecting: true } as IntersectionObserverEntry],
    observer as unknown as IntersectionObserver
  )
  drawFrame?.(1416)
  expect(graphics.draw).toHaveBeenCalledTimes(frames + 1)

  await waitFor(() => expect(context).toHaveBeenCalledWith("2d"))
  vi.spyOn(performance, "now").mockReturnValue(performance.now() + 2500)
  drawFrame?.(3916)
  expect(clearRect).toHaveBeenCalledOnce()
  expect(fill).toHaveBeenCalled()

  fireEvent.click(screen.getByRole("button", { name: /Rời phòng triển lãm/ }))
  expect(onExit).toHaveBeenCalledOnce()
  unmount()
  expect(graphics.dispose).toHaveBeenCalledOnce()
})

it("keeps the exit available on a device without WebGL", async () => {
  graphics.fail = true
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: true }))
  )
  render(<GalleryWalkthroughHero onExit={vi.fn()} />)
  expect(await screen.findByText(/Khung nhìn 3D chưa sẵn sàng/)).toBeInTheDocument()
  expect(screen.getByRole("button", { name: /Rời phòng triển lãm/ })).toBeEnabled()
})
