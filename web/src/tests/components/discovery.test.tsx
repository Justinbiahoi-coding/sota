import { EarthTimeline } from "@/components/home/earth-timeline"
import { ExhibitionPanels } from "@/components/home/exhibition-panels"
import { MuseumEntrance } from "@/components/home/museum-entrance"
import { ObjectOfTheDay } from "@/components/home/object-of-the-day"
import { MuseumDirectory } from "@/components/museum/museum-directory"
import { MuseumInsights } from "@/components/museum/museum-insights"
import { MuseumQuiz } from "@/components/museum/museum-quiz"
import { MuseumSectionNav } from "@/components/museum/museum-section-nav"
import { museumBySlug, objectOfTheDay, timeline } from "@/lib/discovery"
import { museumVisits } from "@/lib/museum-visit"
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const clock = vi.hoisted(() => ({ now: undefined as Date | undefined }))

vi.mock("@/components/site/use-visit-clock", () => ({ useVisitClock: () => clock.now }))

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt || "image"} />,
}))

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

vi.mock("next/dynamic", () => ({ default: () => () => null }))

beforeEach(() => {
  // Friday 18 December 2026, 11:30 in Washington
  clock.now = new Date("2026-12-18T16:30:00Z")
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("ObjectOfTheDay", () => {
  it("shows a placeholder until the Washington clock is known", () => {
    clock.now = undefined
    render(<ObjectOfTheDay />)
    expect(screen.getByRole("article", { name: "Hiện vật của ngày" })).toHaveAttribute(
      "aria-busy",
      "true"
    )
  })

  it("shows today's object, where to find it and tomorrow's", () => {
    const today = objectOfTheDay("2026-12-18")
    const museum = museumBySlug(today.museum)
    render(<ObjectOfTheDay />)
    expect(screen.getByRole("heading", { level: 3, name: today.name })).toBeInTheDocument()
    expect(screen.getByText(museum.name)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Xem trong cẩm nang/ })).toHaveAttribute(
      "href",
      `${museum.detail}#cam-nang`
    )
    expect(
      screen.getByText(`Ngày mai: ${objectOfTheDay("2026-12-19").name}`, { exact: false })
    ).toBeInTheDocument()
  })
})

describe("EarthTimeline", () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(3000)
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000)
    Element.prototype.scrollBy = vi.fn()
    Element.prototype.scrollTo = vi.fn()
  })

  it("lists every object oldest first and ends with today", () => {
    render(<EarthTimeline />)
    const track = screen.getByRole("list", { name: /Dòng thời gian/ })
    const items = within(track).getAllByRole("listitem")
    expect(items).toHaveLength(timeline.length + 1)
    expect(items[0]).toHaveTextContent(/Đồng hồ Trái Đất: lúc 2\d:/)
    expect(
      within(items.at(-1) as HTMLElement).getByRole("link", { name: /Lên lịch tham quan/ })
    ).toHaveAttribute("href", "/dat-ve")
  })

  it("moves through time with the arrows and the era list", () => {
    render(<EarthTimeline />)
    const back = screen.getByRole("button", { name: "Lùi về quá khứ" })
    const forward = screen.getByRole("button", { name: "Tiến về hiện tại" })
    expect(back).toBeDisabled()
    expect(forward).toBeEnabled()
    fireEvent.click(forward)
    expect(Element.prototype.scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ left: expect.any(Number) })
    )

    const eras = screen.getByRole("navigation", { name: "Các thời kỳ" })
    expect(within(eras).getByRole("button", { name: "Trái Đất cổ đại" })).toHaveAttribute(
      "aria-current",
      "true"
    )
    fireEvent.click(within(eras).getByRole("button", { name: "Thế kỷ 20" }))
    expect(Element.prototype.scrollTo).toHaveBeenCalledTimes(2)
  })

  it("runs the big clock from the card at the left edge", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      left: 0,
      right: 1000,
      top: 0,
      bottom: 0,
      width: 1000,
      height: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    })
    const { container } = render(<EarthTimeline />)
    expect(container.querySelector(".sota-timeline__digits")).toHaveTextContent(/^21:\d\d:\d\d$/)
    expect(container.querySelector(".sota-timeline")).not.toHaveAttribute("data-pinned")
  })

  it("pins on large screens so the page scroll moves through time", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
    )
    const scrollPage = vi.fn()
    vi.stubGlobal("scrollTo", scrollPage)
    const { container } = render(<EarthTimeline />)
    const section = container.querySelector(".sota-timeline") as HTMLElement
    expect(section).toHaveAttribute("data-pinned", "true")
    expect(section.style.getPropertyValue("--travel")).toBe("2000px")
    fireEvent.click(screen.getByRole("button", { name: "Tiến về hiện tại" }))
    expect(scrollPage).toHaveBeenCalledWith(expect.objectContaining({ top: expect.any(Number) }))
    fireEvent.focus(
      within(screen.getByRole("list", { name: /Dòng thời gian/ })).getAllByRole("link")[3]
    )
    expect(scrollPage).toHaveBeenCalledTimes(2)
    expect(Element.prototype.scrollTo).not.toHaveBeenCalled()
  })
})

describe("MuseumInsights", () => {
  const asianArt = museumBySlug("nghe-thuat-chau-a")

  it("charts today's crowd estimate and marks the current hour", () => {
    const { container } = render(<MuseumInsights museum={asianArt} />)
    expect(screen.getByRole("button", { name: "Ngày thường" })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    expect(
      screen.getByRole("img", { name: /Mức đông khách ước tính ngày thường/ })
    ).toBeInTheDocument()
    expect(container.querySelector("[data-now]")).toHaveAttribute(
      "title",
      expect.stringMatching(/^11:00/)
    )
    expect(screen.getByText("10:00–11:00")).toBeInTheDocument()
    expect(screen.getByText(/không phải số liệu trực tiếp/)).toBeInTheDocument()
  })

  it("starts on weekends at the weekend and switches on request", () => {
    clock.now = new Date("2026-12-19T16:30:00Z")
    const { container } = render(<MuseumInsights museum={asianArt} />)
    expect(screen.getByRole("button", { name: "Cuối tuần" })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    fireEvent.click(screen.getByRole("button", { name: "Ngày thường" }))
    expect(screen.getByRole("button", { name: "Ngày thường" })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    // a chosen day is not "now", so no bar is highlighted
    expect(container.querySelector("[data-now]")).toBeNull()
  })

  it("flips one fact card at a time", () => {
    render(<MuseumInsights museum={asianArt} />)
    const cards = screen.getAllByRole("button", { expanded: false })
    expect(cards).toHaveLength(3)
    fireEvent.click(cards[0])
    expect(cards[0]).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(cards[1])
    expect(cards[0]).toHaveAttribute("aria-expanded", "false")
    expect(cards[1]).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(cards[1])
    expect(cards[1]).toHaveAttribute("aria-expanded", "false")
  })
})

describe("MuseumQuiz", () => {
  function answer(...labels: RegExp[]) {
    for (const label of labels) fireEvent.click(screen.getByRole("button", { name: label }))
  }

  it("walks through four questions to a museum, a route and a booking link", () => {
    render(<MuseumQuiz />)
    expect(screen.getByText("Câu 1 / 4")).toBeInTheDocument()
    answer(/Máy bay, tên lửa/, /Có trẻ nhỏ/)
    expect(screen.getByText("Câu 3 / 4")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /Câu trước/ }))
    expect(screen.getByText("Câu 2 / 4")).toBeInTheDocument()
    answer(/Có trẻ nhỏ/, /Nửa ngày/, /tàu vũ trụ thật/)

    expect(
      screen.getByRole("heading", { level: 3, name: "Hàng không và Vũ trụ" })
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Đặt vé theo giờ/ })).toHaveAttribute(
      "href",
      "/dat-ve?museum=hang-khong-vu-tru"
    )
    expect(screen.getByRole("link", { name: /Xem bảo tàng/ })).toHaveAttribute(
      "href",
      "/bao-tang/hang-khong-vu-tru"
    )
    expect(screen.getByText("Gặp Wright Flyer")).toBeInTheDocument()
    expect(screen.getByText(/Còn thời gian\? Ghé tiếp/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Làm lại/ }))
    expect(screen.getByText("Câu 1 / 4")).toBeInTheDocument()
  })

  it("takes number keys and shows which museum is ahead", () => {
    const { container } = render(<MuseumQuiz />)
    const card = container.querySelector(".sota-quiz__card") as HTMLElement
    fireEvent.keyDown(card, { key: "a" })
    expect(screen.getByText("Câu 1 / 4")).toBeInTheDocument()
    fireEvent.keyDown(card, { key: "2" })
    expect(screen.getByText("Câu 2 / 4")).toBeInTheDocument()
    const lead = container.querySelectorAll(".sota-quiz__meter [data-lead]")
    expect(lead).toHaveLength(1)
    expect(lead[0]).toHaveTextContent("Hàng không và Vũ trụ")
  })

  it("offers a visit plan for museums without timed tickets", () => {
    render(<MuseumQuiz />)
    answer(/Khủng long/, /Có trẻ nhỏ/, /Nửa ngày/, /Bộ xương/)
    expect(screen.getByRole("heading", { level: 3, name: "Lịch sử Tự nhiên" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Lên lịch tham quan/ })).toHaveAttribute(
      "href",
      "/dat-ve?museum=lich-su-tu-nhien"
    )
  })
})

describe("MuseumEntrance carousel", () => {
  it("shows live opening states and advances every seven seconds", () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: false }))
    )
    render(<MuseumEntrance />)
    expect(screen.getByText(/bảo tàng đang mở · 11:30 ở Washington/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Lịch sử Tự nhiên, mở đến 17:30" })).toHaveAttribute(
      "aria-current",
      "true"
    )
    expect(
      screen.getByRole("button", { name: "Phòng tranh Chân dung Quốc gia, mở đến 19:00" })
    ).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(7000))
    expect(screen.getByRole("button", { name: /^Hàng không và Vũ trụ/ })).toHaveAttribute(
      "aria-current",
      "true"
    )

    fireEvent.click(screen.getByRole("button", { name: "Tạm dừng tự chuyển ảnh" }))
    act(() => vi.advanceTimersByTime(14_000))
    expect(screen.getByRole("button", { name: /^Hàng không và Vũ trụ/ })).toHaveAttribute(
      "aria-current",
      "true"
    )

    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${museumVisits[5].name}`) }))
    expect(screen.getByRole("link", { name: new RegExp(museumVisits[5].name) })).toHaveAttribute(
      "href",
      museumVisits[5].detail
    )
  })

  it("stays still and hides the pause button when motion is reduced", () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true }))
    )
    clock.now = undefined
    const { container } = render(<MuseumEntrance />)
    expect(screen.getByText("Giờ mở cửa theo giờ Washington, D.C.")).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(21_000))
    expect(screen.getByRole("button", { name: /^Lịch sử Tự nhiên/ })).toHaveAttribute(
      "aria-current",
      "true"
    )
    expect(container.querySelector(".sota-hero-pause")).not.toBeVisible()
  })
})

describe("ExhibitionPanels", () => {
  it("opens the panel you point at or tab to", () => {
    render(<ExhibitionPanels />)
    const panels = screen.getAllByRole("listitem")
    expect(panels).toHaveLength(museumVisits.length)
    expect(panels[0]).toHaveAttribute("data-active", "true")
    fireEvent.focus(within(panels[2]).getByRole("link"))
    expect(panels[2]).toHaveAttribute("data-active", "true")
    expect(panels[0]).not.toHaveAttribute("data-active")
    fireEvent.pointerEnter(panels[4], { pointerType: "mouse" })
    expect(within(panels[1]).getByRole("link")).toHaveAttribute(
      "href",
      "/bao-tang/hang-khong-vu-tru#apollo-11"
    )
  })
})

describe("MuseumDirectory", () => {
  it("shows which museums are open and swaps the photograph on focus", () => {
    const { container } = render(<MuseumDirectory />)
    expect(screen.getAllByText("Đang mở, đến 17:30").length).toBeGreaterThan(1)
    expect(screen.getAllByText("Đang mở, đến 19:00").length).toBe(1)
    fireEvent.focus(screen.getByRole("link", { name: /Lịch sử Hoa Kỳ/ }))
    expect(screen.getByText("National Museum of American History")).toBeInTheDocument()
    expect(container.querySelector(".sota-museum-index__frame--behind")).not.toBeNull()
    const layout = container.querySelector(".sota-museum-index__layout") as HTMLElement
    fireEvent.pointerMove(layout, { pointerType: "touch" })
    expect(layout.style.getPropertyValue("--lean-x")).toBe("")
  })

  it("says when a museum opens later or has closed", () => {
    clock.now = new Date("2026-12-18T13:00:00Z")
    const { unmount } = render(<MuseumDirectory />)
    expect(screen.getAllByText("Hôm nay mở lúc 10:00").length).toBeGreaterThan(1)
    unmount()
    clock.now = new Date("2026-12-19T02:00:00Z")
    render(<MuseumDirectory />)
    expect(screen.getAllByText("Đã đóng cửa").length).toBeGreaterThan(1)
  })
})

describe("MuseumSectionNav", () => {
  it("marks the section being read and keeps the ticket link at hand", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      left: 0,
      right: 0,
      top: -600,
      bottom: 0,
      width: 0,
      height: 3000,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    })
    const { container } = render(
      <div>
        <MuseumSectionNav bookingHref="/dat-ve?museum=hirshhorn" bookingLabel="Lên lịch" />
        <section id="trien-lam" />
        <section id="cam-nang" />
      </div>
    )
    const nav = screen.getByRole("navigation", { name: "Các phần của trang" })
    expect(within(nav).getByRole("link", { name: "Cẩm nang" })).toHaveAttribute(
      "aria-current",
      "location"
    )
    expect(within(nav).getByRole("link", { name: "Triển lãm" })).not.toHaveAttribute("aria-current")
    expect(within(nav).getByRole("link", { name: /Lên lịch/ })).toHaveAttribute(
      "href",
      "/dat-ve?museum=hirshhorn"
    )
    expect(
      (container.querySelector(".sota-page-nav") as HTMLElement).style.getPropertyValue("--read")
    ).not.toBe("")
  })
})
