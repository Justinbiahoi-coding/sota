import { Shop3DGallery } from "@/components/shop/shop-gallery-3d"
import { products } from "@/lib/mock-data"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt || "image"} />,
}))

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: { href: string; children: ReactNode; className?: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

vi.mock("@/lib/cart-context", () => ({
  useCart: () => ({
    items: [],
    hydrated: true,
    addItem: vi.fn(),
  }),
}))

const graphics = vi.hoisted(() => ({ setSize: vi.fn(), dispose: vi.fn() }))

vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<typeof import("three")>()),
  WebGLRenderer: class {
    setPixelRatio = vi.fn()
    setSize = graphics.setSize
    dispose = graphics.dispose
  },
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("Shop3DGallery", () => {
  it("renders accessible navigation controls and releases the renderer on unmount", async () => {
    const draw = () => {}
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      createLinearGradient: () => ({ addColorStop: draw }),
      createRadialGradient: () => ({ addColorStop: draw }),
      fillRect: draw,
      beginPath: draw,
      moveTo: draw,
      lineTo: draw,
      stroke: draw,
      save: draw,
      translate: draw,
      rotate: draw,
      strokeRect: draw,
      arc: draw,
      fill: draw,
      bezierCurveTo: draw,
      closePath: draw,
      restore: draw,
      fillText: draw,
    } as unknown as CanvasRenderingContext2D)
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1)
    )
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    )
    const { unmount } = render(<Shop3DGallery products={products.slice(0, 4)} />)
    expect(screen.getByRole("button", { name: "Di chuyển sang trái" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Di chuyển sang phải" })).toBeInTheDocument()
    await waitFor(() => expect(graphics.setSize).toHaveBeenCalled())
    unmount()
    expect(graphics.dispose).toHaveBeenCalledOnce()
  })
})
