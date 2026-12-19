// @vitest-environment jsdom
import fs from "node:fs"
import path from "node:path"
import NaturalHistoryPage from "@/components/museum/natural-history-page"
import { specimens } from "@/lib/natural-history-specimens"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt?: string }) => (
    <span role="img" aria-label={alt || src} data-src={src} />
  ),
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
  window.history.replaceState(null, "", "/")
})

describe("NaturalHistoryPage and specimen thumbnails", () => {
  it("maps every specimen to its own existing WebP thumbnail with zero generic fallbacks", () => {
    const publicDir = path.resolve(process.cwd(), "public")
    const seenImages = new Set<string>()

    for (const specimen of specimens) {
      expect(specimen.image).toBe(`/nhm/specimens/${specimen.id}.webp`)
      expect(seenImages.has(specimen.image)).toBe(false)
      seenImages.add(specimen.image)
      const filePath = path.join(publicDir, specimen.image.replace(/^\//, ""))
      expect(fs.existsSync(filePath)).toBe(true)
    }

    const { container } = render(<NaturalHistoryPage />)
    const listImgs = Array.from(
      container.querySelectorAll(".sota-object-index__thumb [data-src]")
    ).map((el) => el.getAttribute("data-src"))

    expect(listImgs).toHaveLength(specimens.length)
    expect(new Set(listImgs).size).toBe(specimens.length)
    expect(listImgs).not.toContain("/fossil-hall.webp")
  })

  it("filters specimens by category chip and updates the active stage specimen", () => {
    render(<NaturalHistoryPage />)

    const chipGroup = screen.getByRole("group", { name: "Lọc mục lục theo phân loại" })
    fireEvent.click(within(chipGroup).getByRole("button", { name: /Thú tiền sử/i }))

    const indexSection = screen.getByRole("region", { name: "Mục lục hiện vật" })
    const mammothLink = within(indexSection).getByRole("link", { name: /Voi ma mút lông mịn/i })
    fireEvent.click(mammothLink)

    expect(
      screen.getByRole("heading", { level: 2, name: "Voi ma mút lông mịn" })
    ).toBeInTheDocument()
    const stageImgs = screen.getAllByRole("img")
    expect(
      stageImgs.some((el) => el.getAttribute("data-src") === "/nhm/specimens/mammoth.webp")
    ).toBe(true)
  })
})
