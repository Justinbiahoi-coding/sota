import HirshhornMuseum from "@/app/bao-tang/hirshhorn/page"
import AmericanHistoryMuseum from "@/app/bao-tang/lich-su-hoa-ky/page"
import AsianArtMuseum from "@/app/bao-tang/nghe-thuat-chau-a/page"
import PortraitGalleryMuseum from "@/app/bao-tang/phong-tranh-chan-dung/page"
import { MuseumSouvenirStrip } from "@/components/museum/museum-souvenir-strip"
import { products as mockProducts } from "@/lib/mock-data"
import { getCachedShopCatalog, resetShopMediaCache, setCachedShopCatalog } from "@/lib/shop-media"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  museums: vi.fn(),
  products: vi.fn(),
  media: vi.fn(),
}))

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt?: string; src: string }) => (
    <span role="img" aria-label={alt || "image"} data-src={src} />
  ),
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

vi.mock("@/lib/api/client", () => ({
  api: {
    museums: { list: mocks.museums, products: mocks.products },
    media: mocks.media,
  },
}))

afterEach(() => {
  cleanup()
  resetShopMediaCache()
  vi.resetAllMocks()
})

describe("Four new museum visitor pages and souvenir strips", () => {
  it("renders American History, Portrait Gallery, Hirshhorn, and Asian Art museum pages", () => {
    mocks.museums.mockResolvedValue({ data: [] })

    const cases = [
      {
        Component: AmericanHistoryMuseum,
        title: "Bảo tàng Lịch sử Hoa Kỳ",
        slug: "lich-su-hoa-ky",
      },
      {
        Component: PortraitGalleryMuseum,
        title: "Phòng tranh Chân dung Quốc gia",
        slug: "phong-tranh-chan-dung",
      },
      { Component: HirshhornMuseum, title: "Bảo tàng Hirshhorn", slug: "hirshhorn" },
      { Component: AsianArtMuseum, title: "Nghệ thuật châu Á", slug: "nghe-thuat-chau-a" },
    ] as const

    for (const item of cases) {
      const { unmount } = render(<item.Component />)
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(item.title)
      expect(screen.getByRole("link", { name: /Lên lịch tham quan/i })).toHaveAttribute(
        "href",
        `/dat-ve?museum=${item.slug}`
      )
      expect(screen.getByRole("link", { name: /Mở phòng 3D/i })).toHaveAttribute(
        "href",
        `/tham-quan/${item.slug}`
      )
      expect(
        screen.getByRole("heading", { level: 2, name: "Cẩm nang tham quan" })
      ).toBeInTheDocument()
      expect(screen.getByRole("link", { name: /Xem cửa hàng bảo tàng/i })).toHaveAttribute(
        "href",
        `/cua-hang?museum=${item.slug}`
      )
      unmount()
    }
  })

  it("loads live museum souvenirs and resolves media assets cleanly", async () => {
    const vaseId = "c901fa83-65b6-4a58-8422-28af0a8a45d2"
    mocks.museums.mockResolvedValue({
      data: [{ id: "m-hirsh", slug: "hirshhorn-museum-and-sculpture-garden" }],
    })
    mocks.products.mockResolvedValue({
      data: [{ id: vaseId, name: "Mondri Vase - Neon", price: "3188000", stock_quantity: 5 }],
    })
    mocks.media.mockResolvedValue({
      data: [
        { media_type: "image", is_primary: true, storage_path: "https://cdn.shopify.com/vase.jpg" },
      ],
    })

    render(<MuseumSouvenirStrip museumSlug="hirshhorn" museumName="Bảo tàng Hirshhorn" />)
    expect(await screen.findByText("Mondri Vase - Neon")).toBeInTheDocument()
    await waitFor(() => expect(mocks.media).toHaveBeenCalledWith("souvenir", vaseId))
  })

  it("uses cached shop catalog immediately when already populated", () => {
    setCachedShopCatalog(mockProducts)
    render(<MuseumSouvenirStrip museumSlug="lich-su-tu-nhien" museumName="Lịch sử Tự nhiên" />)
    expect(screen.getByRole("heading", { name: "Quà lưu niệm" })).toBeInTheDocument()
    expect(mocks.museums).not.toHaveBeenCalled()
  })

  it("holds four empty places while the shop answers instead of flashing samples", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://shop.test")
    let answer: (value: { data: unknown[] }) => void = () => {}
    mocks.museums.mockReturnValue(
      new Promise((resolve) => {
        answer = resolve
      })
    )
    mocks.products.mockResolvedValue({
      data: [
        {
          id: "c901fa83-65b6-4a58-8422-28af0a8a45d2",
          name: "Mondri Vase - Neon",
          price: "3188000",
          stock_quantity: 5,
        },
      ],
    })
    mocks.media.mockResolvedValue({ data: [] })

    const { container } = render(
      <MuseumSouvenirStrip museumSlug="hirshhorn" museumName="Bảo tàng Hirshhorn" />
    )
    expect(screen.getByRole("list", { name: "Đang lấy quà lưu niệm" })).toHaveAttribute(
      "aria-busy",
      "true"
    )
    expect(container.querySelectorAll(".sota-souvenir")).toHaveLength(4)
    expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument()

    answer({ data: [{ id: "m-hirsh", slug: "hirshhorn-museum-and-sculpture-garden" }] })
    expect(
      await screen.findByRole("heading", { level: 3, name: "Mondri Vase - Neon" })
    ).toBeInTheDocument()
    expect(screen.queryByRole("list", { name: "Đang lấy quà lưu niệm" })).not.toBeInTheDocument()
    // No picture came back: the card keeps the shop's own photograph rather than an empty box.
    await waitFor(() =>
      expect(container.querySelector(".sota-souvenir .sota-loading-surface")).toBeNull()
    )
    vi.unstubAllEnvs()
  })

  it("falls back to sample souvenirs when the shop cannot be reached", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://shop.test")
    mocks.museums.mockRejectedValue(new Error("offline"))
    const { container } = render(
      <MuseumSouvenirStrip museumSlug="hirshhorn" museumName="Bảo tàng Hirshhorn" />
    )
    await waitFor(() =>
      expect(container.querySelectorAll("a.sota-souvenir").length).toBeGreaterThan(0)
    )
    expect(container.querySelectorAll("a.sota-souvenir").length).toBeLessThanOrEqual(4)
    expect(
      screen.getByText("Ấn phẩm và kỷ vật của Bảo tàng Hirshhorn, giao tận nhà.")
    ).toBeInTheDocument()
    vi.unstubAllEnvs()
  })

  it("does not remember a catalog that is missing a museum", async () => {
    mocks.museums.mockResolvedValue({
      data: [
        { id: "m-hirsh", slug: "hirshhorn-museum-and-sculpture-garden" },
        { id: "m-down", slug: "national-portrait-gallery" },
      ],
    })
    mocks.products.mockImplementation(async (museumId: string) => {
      if (museumId === "m-down") throw new Error("down")
      return {
        data: [
          {
            id: "c901fa83-65b6-4a58-8422-28af0a8a45d2",
            name: "Mondri Vase - Neon",
            price: "3188000",
            stock_quantity: 5,
          },
        ],
      }
    })
    mocks.media.mockResolvedValue({ data: [] })
    render(<MuseumSouvenirStrip museumSlug="hirshhorn" museumName="Bảo tàng Hirshhorn" />)
    expect(await screen.findByText("Mondri Vase - Neon")).toBeInTheDocument()
    expect(getCachedShopCatalog()).toBeNull()
  })
})
