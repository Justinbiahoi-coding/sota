// @vitest-environment jsdom
import type { ReactNode } from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { SiteHeader } from "@/components/site/site-header"
import { SiteFooter } from "@/components/site/site-footer"
import { AuthActions } from "@/components/site/auth-actions"
import { GalleryMasthead } from "@/components/site/gallery-masthead"
import { PfFrontSection } from "@/components/home/pf-front-section"
import { PfReviewsSection } from "@/components/home/pf-reviews-section"
import { NAV } from "@/components/site/nav"
import KhamPhaPage from "@/app/kham-pha/page"

const listMuseumsMock = vi.fn()

vi.mock("@/lib/api/client", () => ({
  api: {
    museums: {
      list: (...args: unknown[]) => listMuseumsMock(...args),
    },
  },
}))

let mockPathname = "/"

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt ?? "image"} />,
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
    onClick?: () => void
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

vi.mock("@/lib/cart-context", () => ({
  useCart: () => ({
    items: [],
    totalQty: 0,
    hydrated: true,
    updateQty: vi.fn(),
    removeItem: vi.fn(),
  }),
}))

afterEach(() => {
  cleanup()
  localStorage.clear()
  mockPathname = "/"
})

describe("Navigation links and SiteHeader visibility", () => {
  it("renders visible header on homepage with zero dead museum links and working drawer", async () => {
    mockPathname = "/"
    const { container } = render(<SiteHeader />)

    expect(await screen.findByRole("link", { name: /Đăng nhập/i })).toBeInTheDocument()

    const header = container.querySelector("header")
    expect(header).not.toBeNull()
    expect(header?.getAttribute("data-hidden")).toBeNull()

    const hrefs = Array.from(container.querySelectorAll("a[href]")).map((a) => a.getAttribute("href"))
    expect(hrefs).not.toContain("/bao-tang")
    expect(hrefs).not.toContain("/bao-tang/lich-su-hoa-ky")
    expect(hrefs).toContain("/kham-pha")
    expect(hrefs).toContain("/dat-ve")
    expect(hrefs).toContain("/cua-hang")

    const menuBtn = container.querySelector('button[aria-label="Mở menu"]')
    expect(menuBtn).not.toBeNull()
    fireEvent.click(menuBtn!)
    expect(container.querySelector('button[aria-label="Đóng menu"]')).not.toBeNull()
  })

  it("renders SiteFooter and NAV without dead /bao-tang index routes", () => {
    const navHrefs = NAV.flatMap((n) => [n.href, ...(n.dropdown?.map((d) => d.href) ?? [])])
    expect(navHrefs).not.toContain("/bao-tang")

    const { container } = render(<SiteFooter />)
    expect(container.querySelector("footer")).not.toBeNull()
    expect(screen.getByText(/Smithsonian Open Access/i)).toBeInTheDocument()
  })

  it("switches AuthActions state between guest and local user", async () => {
    render(<AuthActions />)
    expect(await screen.findByRole("link", { name: /Đăng nhập/i })).toHaveAttribute("href", "/dang-nhap")

    cleanup()
    localStorage.setItem("sota_user_name", "Minh Khôi")
    render(<AuthActions />)
    const logoutBtn = await screen.findByRole("button", { name: /Đăng xuất/i })
    fireEvent.click(logoutBtn)
    expect(localStorage.getItem("sota_user_name")).toBeNull()
  })
})

describe("Editorial home sections and GalleryMasthead", () => {
  it("renders PfFrontSection and PfReviewsSection with zero dead # or /hien-vat/ links", () => {
    const front = render(<PfFrontSection />)
    const frontHrefs = Array.from(front.container.querySelectorAll("a")).map((a) => a.getAttribute("href"))
    expect(frontHrefs.every((h) => h && h !== "#")).toBe(true)

    const reviews = render(<PfReviewsSection />)
    const reviewHrefs = Array.from(reviews.container.querySelectorAll("a")).map((a) => a.getAttribute("href"))
    expect(reviewHrefs.every((h) => h && !h.startsWith("/hien-vat/"))).toBe(true)
  })

  it("renders GalleryMasthead title, description, and optional preview artwork", () => {
    render(
      <GalleryMasthead
        label="Cửa hàng Smithsonian"
        title="Quà lưu niệm."
        description="Mô tả danh mục"
        image="/fossil-hall.webp"
      />
    )
    expect(screen.getByRole("heading", { name: /Quà lưu niệm/i })).toBeInTheDocument()
    expect(screen.getByText("Mô tả danh mục")).toBeInTheDocument()
  })

  it("renders KhamPhaPage with readable heading and valid museum card links", async () => {
    listMuseumsMock.mockResolvedValueOnce({
      data: [
        {
          id: "m1",
          name: "National Museum of Natural History",
          slug: "national-museum-of-natural-history",
          description: "Fossils",
          address: "10th St",
          city: "Washington, D.C.",
          cover_image_path: "nhm/cover.webp",
        },
        {
          id: "m2",
          name: "National Museum of American History",
          slug: "national-museum-of-american-history",
          description: null,
          address: "1300 Constitution Ave",
          city: "Washington, D.C.",
          cover_image_path: "https://example.com/amh.webp",
        },
      ],
    })

    const { container } = render(<KhamPhaPage />)
    expect(screen.getByRole("heading", { level: 1, name: /Khám phá/i })).toBeInTheDocument()

    expect(await screen.findByText(/National Museum of American History/i)).toBeInTheDocument()

    const links = Array.from(container.querySelectorAll("a[href]")).map((el) => el.getAttribute("href"))
    expect(links).not.toContain("/bao-tang/lich-su-hoa-ky")
    expect(links).toContain("/bao-tang/lich-su-tu-nhien")
    expect(links).toContain("/cua-hang?museum=lich-su-hoa-ky")
    expect(links).toContain("/dat-ve?museum=lich-su-hoa-ky")
  })
})
