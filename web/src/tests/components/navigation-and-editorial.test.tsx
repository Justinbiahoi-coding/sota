import AirAndSpaceMuseum from "@/app/bao-tang/hang-khong-vu-tru/page"
import NaturalHistoryMuseum from "@/app/bao-tang/lich-su-tu-nhien/page"
import KhamPhaPage from "@/app/kham-pha/page"
import Home from "@/app/page"
import { PfFrontSection } from "@/components/home/pf-front-section"
import { PfReviewsSection } from "@/components/home/pf-reviews-section"
import { AirModelGallery } from "@/components/museum/air-space/model-gallery"
import NaturalHistoryTour from "@/components/museum/natural-history-page"
import { AuthActions } from "@/components/site/auth-actions"
import { GalleryMasthead } from "@/components/site/gallery-masthead"
import { NAV } from "@/components/site/nav"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { VisitHours } from "@/components/site/visit-facts"
import { isChristmasInWashington, museumVisits } from "@/lib/museum-visit"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

let mockPathname = "/"
const { mockStage } = vi.hoisted(() => ({
  mockStage: {
    load: vi.fn(),
    reset: vi.fn(),
    spin: vi.fn(),
    orbit: vi.fn(),
    zoom: vi.fn(),
    dispose: vi.fn(),
  },
}))

vi.mock("@/components/museum/air-space/stage", () => ({ createAirStage: () => mockStage }))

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
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("Navigation links and SiteHeader visibility", () => {
  it("renders visible header on homepage with zero dead museum links and working drawer", async () => {
    mockPathname = "/"
    const { container } = render(<SiteHeader />)

    expect(await screen.findByRole("link", { name: /Tài khoản/i })).toBeInTheDocument()

    const header = container.querySelector("header")
    expect(header).not.toBeNull()
    expect(header?.getAttribute("data-hidden")).toBeNull()

    const hrefs = Array.from(container.querySelectorAll("a[href]")).map((a) =>
      a.getAttribute("href")
    )
    expect(hrefs).not.toContain("/bao-tang")
    expect(hrefs).not.toContain("/bao-tang/lich-su-hoa-ky")
    expect(hrefs).toContain("/kham-pha")
    expect(hrefs).toContain("/dat-ve")
    expect(hrefs).toContain("/cua-hang")

    const menuBtn = container.querySelector('button[aria-label="Mở menu"]')
    expect(menuBtn).not.toBeNull()
    fireEvent.click(menuBtn!)
    expect(menuBtn).toHaveAttribute("aria-expanded", "true")
    fireEvent.keyDown(menuBtn!, { key: "Escape" })
    expect(menuBtn).toHaveAttribute("aria-expanded", "false")
    expect(menuBtn).toHaveFocus()
    fireEvent.click(menuBtn!)
    fireEvent.pointerDown(document.body)
    expect(menuBtn).toHaveAttribute("aria-expanded", "false")
  })

  it("renders SiteFooter and NAV without dead /bao-tang index routes", () => {
    const navHrefs = NAV.map(({ href }) => String(href))
    expect(navHrefs).not.toContain("/bao-tang")

    const { container } = render(<SiteFooter />)
    expect(container.querySelector("footer")).not.toBeNull()
    expect(screen.getByText(/Smithsonian Open Access/i)).toBeInTheDocument()
  })

  it("switches AuthActions state between guest and local user", async () => {
    render(<AuthActions />)
    expect(await screen.findByRole("link", { name: /Đăng nhập/i })).toHaveAttribute(
      "href",
      "/dang-nhap"
    )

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
    const frontHrefs = Array.from(front.container.querySelectorAll("a")).map((a) =>
      a.getAttribute("href")
    )
    expect(frontHrefs.every((h) => h && h !== "#")).toBe(true)

    const reviews = render(<PfReviewsSection />)
    const reviewHrefs = Array.from(reviews.container.querySelectorAll("a")).map((a) =>
      a.getAttribute("href")
    )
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

  it("lists all six museums with practical visits and only valid internal destinations", () => {
    render(<KhamPhaPage />)
    expect(
      screen.getByRole("heading", { level: 1, name: /Danh sách bảo tàng/i })
    ).toBeInTheDocument()
    expect(screen.queryAllByRole("link", { name: /Trang chính thức/ })).toHaveLength(0)
    const directory = screen.getByRole("region", { name: "Danh sách bảo tàng" })
    expect(within(directory).getAllByRole("article")).toHaveLength(6)
    expect(
      within(directory)
        .getAllByRole("link", { name: /Xem bảo tàng/ })
        .map((link) => link.getAttribute("href"))
    ).toEqual([
      "/bao-tang/lich-su-tu-nhien",
      "/bao-tang/hang-khong-vu-tru",
      "/bao-tang/lich-su-hoa-ky",
      "/bao-tang/phong-tranh-chan-dung",
      "/bao-tang/hirshhorn",
      "/bao-tang/nghe-thuat-chau-a",
    ])
    fireEvent.focus(screen.getByRole("link", { name: /Lịch sử Hoa Kỳ/i }))
    expect(screen.getByText("National Museum of American History")).toBeInTheDocument()
    window.history.replaceState({}, "", "/kham-pha#hirshhorn")
    fireEvent(window, new HashChangeEvent("hashchange"))
    return screen
      .findByText("Hirshhorn Museum and Sculpture Garden")
      .then(() => window.history.replaceState({}, "", "/"))
  })

  it("shows an immediate visit plan and keeps 3D opt-in with a reduced-motion visit", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true }))
    )
    vi.spyOn(HTMLElement.prototype, "focus")
    const { container } = render(<Home />)
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole("link", { name: /Đặt vé tham quan/i })[0]).toHaveAttribute(
      "href",
      "/dat-ve"
    )
    expect(screen.getAllByText(/Miễn phí · Cần vé theo giờ/).length).toBeGreaterThan(0)
    expect(container.querySelector("canvas, iframe")).toBeNull()
    const entrance = screen.getByRole("button", { name: /Bước vào phòng tranh/i })
    expect(entrance).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(entrance)
    expect(entrance).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(await screen.findByRole("button", { name: /Rời phòng triển lãm/i }))
    expect(entrance).toHaveAttribute("aria-expanded", "false")
  })

  it("provides the correct actions, on-demand films and exhibition targets on both museum pages", async () => {
    let offscreen: IntersectionObserverCallback | undefined
    const observer = { observe: vi.fn(), disconnect: vi.fn() }
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          offscreen = callback
          return observer
        }
      }
    )
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined)
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
    const { container, rerender } = render(<NaturalHistoryMuseum />)
    expect(screen.getByText("Miễn phí · Không cần vé")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Mở phòng 3D/ })).toHaveAttribute(
      "href",
      "/tham-quan/lich-su-tu-nhien"
    )
    const film = container.querySelector("video")!
    expect(film).toHaveAttribute("preload", "none")
    fireEvent.click(screen.getByRole("button", { name: "Phát đoạn phim" }))
    expect(play).toHaveBeenCalled()
    fireEvent.play(film)
    vi.spyOn(film, "paused", "get").mockReturnValue(false)
    fireEvent.click(screen.getByRole("button", { name: "Tạm dừng" }))
    expect(pause).toHaveBeenCalled()
    offscreen?.(
      [{ isIntersecting: false } as IntersectionObserverEntry],
      observer as unknown as IntersectionObserver
    )
    expect(pause).toHaveBeenCalledTimes(2)
    fireEvent.pause(film)
    play.mockRejectedValueOnce(new Error("Unavailable"))
    vi.spyOn(film, "paused", "get").mockReturnValue(true)
    fireEvent.click(screen.getByRole("button", { name: "Phát đoạn phim" }))
    expect(await screen.findByText(/Chưa phát được/)).toBeInTheDocument()
    rerender(<AirAndSpaceMuseum />)
    expect(screen.getByRole("link", { name: /Đặt vé theo giờ/ })).toHaveAttribute(
      "href",
      "/dat-ve?museum=hang-khong-vu-tru"
    )
    expect(document.getElementById("apollo-11")).not.toBeNull()
  })

  it("uses Washington dates for opening hours and respects the Christmas closure", async () => {
    expect(isChristmasInWashington(new Date("2026-12-25T03:00:00Z"))).toBe(false)
    expect(isChristmasInWashington(new Date("2026-12-25T18:00:00Z"))).toBe(true)
    vi.setSystemTime(new Date("2026-12-25T18:00:00Z"))
    try {
      render(<VisitHours museum={museumVisits[0]} />)
      expect(await screen.findByText("Đóng cửa hôm nay")).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it("matches the active visitor section and keeps admin chrome outside the public shell", () => {
    mockPathname = "/bao-tang/lich-su-tu-nhien"
    const view = render(
      <>
        <SiteHeader />
        <SiteFooter />
      </>
    )
    expect(
      within(screen.getByRole("navigation", { name: "Điều hướng chính" })).getByRole("link", {
        name: "Khám phá",
      })
    ).toHaveAttribute("aria-current", "page")
    mockPathname = "/admin"
    view.rerender(
      <>
        <SiteHeader />
        <SiteFooter />
      </>
    )
    expect(screen.queryByRole("banner")).not.toBeInTheDocument()
    expect(screen.queryByRole("contentinfo")).not.toBeInTheDocument()
  })

  it("opens linked specimens and waits for the visitor to request the embedded model", async () => {
    window.history.replaceState({}, "", "/tham-quan/lich-su-tu-nhien#mammoth")
    const { container } = render(<NaturalHistoryTour />)
    try {
      expect(
        await screen.findByRole("heading", { name: /Voi ma mút lông mịn/i })
      ).toBeInTheDocument()
      expect(container.querySelector("iframe")).toBeNull()
      const open = screen.getByRole("button", { name: "Mở mô hình 3D" })
      fireEvent.click(open)
      expect(screen.getByTitle("Mô hình 3D tương tác")).toBeInTheDocument()
      fireEvent.load(screen.getByTitle("Mô hình 3D tương tác"))
      fireEvent.click(screen.getByRole("button", { name: "Ảnh" }))
      fireEvent.change(screen.getByRole("searchbox"), { target: { value: "khung long bao chua" } })
      expect(screen.getByRole("heading", { name: /Khủng long bạo chúa/i })).toBeInTheDocument()
      expect(container.querySelector("iframe")).toBeNull()
      fireEvent.change(screen.getByLabelText("Phân loại"), { target: { value: "Thú tiền sử" } })
      expect(screen.getByRole("heading", { name: /Không tìm thấy/i })).toBeInTheDocument()
      fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }))
      fireEvent.click(screen.getByRole("link", { name: /Khủng long bạo chúa/i }))
      fireEvent.click(screen.getByRole("button", { name: "Hiện vật tiếp theo" }))
      expect(window.location.hash).toBe("#triceratops")
      fireEvent.click(screen.getByRole("button", { name: "Hiện vật trước" }))
      expect(window.location.hash).toBe("#trex")
    } finally {
      window.history.replaceState({}, "", "/")
    }
  })

  it("filters the aviation room by era and offers an alternate archive model", () => {
    const { container } = render(<AirModelGallery />)
    expect(container.querySelector("canvas, iframe")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Bản lưu trữ" }))
    expect(screen.getByRole("link", { name: "Mở trên Sketchfab" })).toHaveAttribute(
      "target",
      "_blank"
    )
    fireEvent.change(screen.getByLabelText("Giai đoạn"), { target: { value: "Thế kỷ XXI" } })
    expect(screen.getByRole("status")).toHaveTextContent(/1 \/ \d+ hiện vật/)
    expect(container.querySelector("iframe")).toBeNull()
  })

  it("starts the local aviation model on request and offers retry and keyboard controls", async () => {
    mockStage.load.mockRejectedValueOnce(new Error("Missing model")).mockResolvedValue(undefined)
    const view = render(<AirModelGallery />)
    fireEvent.click(screen.getByRole("button", { name: "Mở mô hình 3D" }))
    fireEvent.click(await screen.findByRole("button", { name: "Tải lại mô hình" }))
    const viewer = await screen.findByRole("application")
    await screen.findByRole("button", { name: "Phóng to" })
    fireEvent.keyDown(viewer, { key: "ArrowRight" })
    fireEvent.keyDown(viewer, { key: "+" })
    fireEvent.keyDown(viewer, { key: "Home" })
    fireEvent.click(screen.getByRole("button", { name: "Phóng to" }))
    fireEvent.click(screen.getByRole("button", { name: "Tự xoay", pressed: false }))
    expect(mockStage.orbit).toHaveBeenCalledWith(-0.23)
    expect(mockStage.zoom).toHaveBeenCalledWith(0.84)
    expect(mockStage.zoom).toHaveBeenCalledWith(0.83)
    expect(mockStage.reset).toHaveBeenCalled()
    expect(mockStage.spin).toHaveBeenCalledWith(true)
    view.unmount()
    expect(mockStage.dispose).toHaveBeenCalled()
  })
})
