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
  sessionStorage.clear()
  graphics.draw.mockClear()
  graphics.dispose.mockClear()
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
  const onExit = vi.fn()
  const { container, unmount } = render(<GalleryWalkthroughHero onExit={onExit} />)
  expect(screen.getByText("Loading exhibition")).toBeVisible()
  const stage = container.querySelector<HTMLElement>(".gallery-stage")!
  const journey = container.querySelector<HTMLElement>(".gallery-journey")!
  const bounds = vi.spyOn(journey, "getBoundingClientRect")
  bounds.mockReturnValue({ top: 0, height: 1800 } as DOMRect)
  await waitFor(() => expect(graphics.draw).toHaveBeenCalled())

  bounds.mockReturnValue({ top: -500, height: 1800 } as DOMRect)
  fireEvent.scroll(window)
  act(() => {
    for (let index = 0; index < 85; index++) drawFrame?.(index * 16)
  })
  expect(stage.style.getPropertyValue("--intro-opacity")).toBe("0.000")
  expect(screen.getByRole("link", { name: /Khám phá 6 bảo tàng/ })).toHaveAttribute(
    "href",
    "/kham-pha"
  )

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
  const onExit = vi.fn()
  const { container } = render(<GalleryWalkthroughHero onExit={onExit} />)
  await waitFor(() =>
    expect(container.querySelector(".gallery-loader")).toHaveAttribute("aria-hidden", "true")
  )
  expect(screen.getByRole("link", { name: /Khám phá 6 bảo tàng/ })).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: /Rời phòng triển lãm/ }))
  expect(onExit).toHaveBeenCalledOnce()
})
