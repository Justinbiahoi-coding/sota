import { Pf3dFeature } from "@/components/home/pf-3d-feature"
import { LiquidCanvas } from "@/components/liquid-canvas"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

let currentPathname = "/"

vi.mock("next/navigation", () => ({
  usePathname: () => currentPathname,
}))

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt ?? "preview"} />,
}))

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string
    children: ReactNode
    className?: string
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

afterEach(() => {
  cleanup()
  currentPathname = "/"
})

describe("LiquidCanvas route gating", () => {
  it("renders on ambient routes and skips rendering on opaque editorial routes", () => {
    currentPathname = "/"
    const { container, rerender } = render(<LiquidCanvas />)
    expect(container.querySelector(".lb1")).not.toBeNull()

    currentPathname = "/dang-nhap"
    rerender(<LiquidCanvas />)
    expect(container.firstChild).toBeNull()

    currentPathname = "/dat-ve"
    rerender(<LiquidCanvas />)
    expect(container.firstChild).toBeNull()
  })
})

describe("Pf3dFeature lazy Sketchfab mounting", () => {
  it("renders preview cards by default and mounts 3D iframe only on user activation", () => {
    const { container } = render(<Pf3dFeature />)

    expect(container.querySelectorAll("iframe")).toHaveLength(0)

    const activateBtns = screen.getAllByRole("button", { name: /Xoay 3D tại đây/i })
    expect(activateBtns).toHaveLength(4)

    fireEvent.click(activateBtns[0])
    const iframes = container.querySelectorAll("iframe")
    expect(iframes).toHaveLength(1)
    expect(iframes[0]?.getAttribute("src")).toContain(
      "sketchfab.com/models/62c596640dad4f15b36e751225bf6fca"
    )
  })
})
