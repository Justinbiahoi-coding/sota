import CommunityPage, { metadata } from "@/app/cong-dong/page"
import { AccountCommunity } from "@/components/account/account-community"
import { CommunityHub } from "@/components/community/community-hub"
import { NAV, isNavCurrent } from "@/components/site/nav"
import { resetCommunityMuseums } from "@/lib/guestbook"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const { api, params } = vi.hoisted(() => ({
  params: { current: "" },
  api: {
    museums: vi.fn(),
    ratingSummary: vi.fn(),
    rate: vi.fn(),
    unrate: vi.fn(),
    myRatings: vi.fn(),
    comments: vi.fn(),
    write: vi.fn(),
    edit: vi.fn(),
    remove: vi.fn(),
    myComments: vi.fn(),
  },
}))

vi.mock("@/lib/api/community", () => ({ community: api }))
vi.mock("@/components/community/use-viewer", () => ({
  useViewer: () => ({ status: "member", id: "u-me", name: "Minh Anh" }),
}))
vi.mock("next/navigation", () => ({
  usePathname: () => "/cong-dong",
  useSearchParams: () => new URLSearchParams(params.current),
}))
vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt || "image"} />,
}))
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

const MUSEUMS = [
  {
    id: "m-nature",
    slug: "national-museum-of-natural-history",
    rating_summary: { average_rating: null, rating_count: 0 },
  },
  {
    id: "m-air",
    slug: "national-air-and-space-museum",
    rating_summary: { average_rating: 4.8, rating_count: 12 },
  },
  {
    id: "m-hirsh",
    slug: "hirshhorn-museum-and-sculpture-garden",
    rating_summary: { average_rating: 4.5, rating_count: 2 },
  },
]

function thread(id: string, museum: string, created: string, change = {}) {
  return {
    id,
    museum_id: museum,
    parent_id: null,
    root_id: null,
    depth: 0,
    status: "visible",
    user_id: "u-other",
    author_display_name: "Quốc Bảo",
    content: `Chủ đề ${id}`,
    edited_at: null,
    created_at: created,
    updated_at: created,
    replies: [],
    ...change,
  }
}

beforeEach(() => {
  params.current = ""
  api.museums.mockResolvedValue({ data: MUSEUMS })
  api.ratingSummary.mockResolvedValue({
    data: {
      average_rating: null,
      rating_count: 0,
      rating_breakdown: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
    },
  })
  api.myRatings.mockResolvedValue({ data: [] })
  api.comments.mockImplementation(async (museumId: string) => {
    if (museumId === "m-hirsh") {
      return {
        data: [
          thread("h1", museumId, "2026-12-19T09:00:00Z", {
            replies: [
              thread("h1r", museumId, "2026-12-19T09:05:00Z", { parent_id: "h1", depth: 1 }),
            ],
          }),
          thread("h0", museumId, "2026-12-18T09:00:00Z", { author_display_name: null }),
        ],
        pagination: { limit: 3, offset: 0, total: 7 },
      }
    }
    if (museumId === "m-air") {
      return {
        data: [
          thread("a1", museumId, "2026-12-19T08:00:00Z"),
          thread("gone", museumId, "2026-12-19T10:00:00Z", {
            status: "deleted",
            content: null,
            replies: [
              thread("gr", museumId, "2026-12-19T10:01:00Z", { parent_id: "gone", depth: 1 }),
            ],
          }),
        ],
        pagination: { limit: 3, offset: 0, total: 2 },
      }
    }
    return { data: [], pagination: { limit: 3, offset: 0, total: 0 } }
  })
})

afterEach(() => {
  cleanup()
  resetCommunityMuseums()
  window.history.replaceState(null, "", "/")
  vi.resetAllMocks()
})

describe("Community page", () => {
  it("has its own place in the menu and is described for search engines", () => {
    expect(NAV.map(({ href }) => href)).toEqual(["/kham-pha", "/cua-hang", "/cong-dong"])
    expect(isNavCurrent("/cong-dong", "/cong-dong")).toBe(true)
    expect(isNavCurrent("/cong-dong", "/kham-pha")).toBe(false)
    expect(metadata.title).toBe("Cộng đồng")
    render(<CommunityPage />)
    expect(screen.getByRole("heading", { level: 1, name: "Cộng đồng" })).toBeInTheDocument()
  })

  it("lines up the six books by rating and opens the one written in last", async () => {
    render(<CommunityHub />)
    const shelves = screen.getByRole("group", { name: "Chọn sổ lưu bút của một bảo tàng" })
    expect(within(shelves).getAllByRole("button")).toHaveLength(6)
    expect(within(shelves).getAllByText("Đang mở sổ…")).toHaveLength(6)

    expect(
      await screen.findByText("14 lượt chấm sao và 9 chủ đề trong cả sáu cuốn sổ.")
    ).toBeInTheDocument()
    const names = within(shelves)
      .getAllByRole("button")
      .map((button) => button.querySelector("strong")?.textContent)
    expect(names.slice(0, 3)).toEqual([
      "Hàng không và Vũ trụ",
      "Bảo tàng Hirshhorn",
      "Lịch sử Tự nhiên",
    ])
    const air = within(shelves).getByRole("button", { name: /Hàng không và Vũ trụ/ })
    expect(within(air).getByText("4,8")).toBeInTheDocument()
    expect(within(air).getByText("12 lượt chấm, 2 chủ đề")).toBeInTheDocument()
    expect(within(shelves).getByRole("button", { name: /Lịch sử Tự nhiên/ })).toHaveTextContent(
      "Chưa có ai chấm"
    )
    // A museum the backend did not list keeps its description instead of made-up figures.
    expect(
      within(shelves).getByRole("button", { name: /Nghệ thuật châu Á/ })
    ).not.toHaveTextContent("lượt chấm")

    // Hirshhorn has the newest line, so its book is the one open below.
    expect(within(shelves).getByRole("button", { name: /Bảo tàng Hirshhorn/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    expect(await screen.findByRole("region", { name: "Bảo tàng Hirshhorn" })).toBeInTheDocument()
  })

  it("lists the latest lines of all books, newest first, without the removed ones", async () => {
    render(<CommunityHub />)
    const latest = screen.getByRole("region", { name: "Vừa ghi vào sổ" })
    expect(latest).toHaveAttribute("aria-busy", "true")
    await waitFor(() => expect(latest).toHaveAttribute("aria-busy", "false"))
    const lines = within(latest).getAllByRole("button")
    expect(lines.map((line) => line.querySelector(".sota-commons__quote")?.textContent)).toEqual([
      "Chủ đề h1",
      "Chủ đề a1",
      "Chủ đề h0",
    ])
    expect(lines[0]).toHaveTextContent("Bảo tàng Hirshhorn")
    expect(lines[0]).toHaveTextContent(/Quốc Bảo, .*, 1 trả lời/)
    expect(lines[2]).toHaveTextContent("Khách tham quan")
    expect(lines[1].querySelector(".sota-commons__by")?.textContent).not.toMatch(/trả lời/)

    fireEvent.click(lines[1])
    expect(
      screen.getByRole("button", { name: /Hàng không và Vũ trụ/, pressed: true })
    ).toBeInTheDocument()
    expect(await screen.findByRole("region", { name: "Hàng không và Vũ trụ" })).toBeInTheDocument()
    expect(window.location.search).toBe("?phong=hang-khong-vu-tru")
  })

  it("opens the book named in the address and sends sign-in back to it", async () => {
    params.current = "phong=lich-su-tu-nhien"
    render(<CommunityHub />)
    expect(await screen.findByRole("region", { name: "Lịch sử Tự nhiên" })).toBeInTheDocument()
    expect(screen.getByText(/Bạn đã tới Bảo tàng Lịch sử Tự nhiên\?/)).toBeInTheDocument()
    await waitFor(() =>
      expect(api.comments).toHaveBeenCalledWith("m-nature", { limit: 8, sort: "newest" })
    )

    const shelves = screen.getByRole("group", { name: "Chọn sổ lưu bút của một bảo tàng" })
    fireEvent.click(within(shelves).getByRole("button", { name: /Bảo tàng Hirshhorn/ }))
    expect(await screen.findByRole("region", { name: "Bảo tàng Hirshhorn" })).toBeInTheDocument()
    expect(window.location.search).toBe("?phong=hirshhorn")
  })

  it("ignores an unknown book in the address", async () => {
    params.current = "phong=khong-co"
    render(<CommunityHub />)
    expect(await screen.findByRole("region", { name: "Bảo tàng Hirshhorn" })).toBeInTheDocument()
  })

  it("reads the figures again after a rating in the open book", async () => {
    api.rate.mockResolvedValue({ data: { rating: 5 } })
    render(<CommunityHub />)
    fireEvent.click(await screen.findByRole("radio", { name: "5 sao: Nhất định phải đi" }))
    await waitFor(() => expect(api.rate).toHaveBeenCalledWith("m-hirsh", 5))
    await waitFor(() => expect(api.museums).toHaveBeenCalledTimes(2))
  })

  it("says so when the books cannot be read, and when nobody has written yet", async () => {
    api.museums.mockRejectedValue(new Error("offline"))
    const { unmount } = render(<CommunityHub />)
    expect(
      await screen.findByText(/Chưa kết nối được máy chủ nên chưa đọc được sổ/)
    ).toBeInTheDocument()
    expect(screen.getAllByText("Chưa có ai chấm")).toHaveLength(6)
    unmount()
    resetCommunityMuseums()

    api.museums.mockResolvedValue({ data: MUSEUMS })
    api.comments.mockResolvedValue({ data: [], pagination: { limit: 3, offset: 0, total: 0 } })
    render(<CommunityHub />)
    expect(await screen.findByText(/Chưa ai viết gì/)).toBeInTheDocument()
  })

  it("still shows the ratings when one book's lines cannot be read", async () => {
    api.comments.mockImplementation(async (museumId: string) => {
      if (museumId === "m-air") throw new Error("down")
      return { data: [], pagination: { limit: 3, offset: 0, total: 0 } }
    })
    render(<CommunityHub />)
    expect(await screen.findByText("12 lượt chấm, 0 chủ đề")).toBeInTheDocument()
  })
})

describe("What the member left in the books", () => {
  it("lists rated museums and written lines with links back to each book", async () => {
    api.myRatings.mockResolvedValue({
      data: [
        {
          id: "r1",
          museum_id: "m-hirsh",
          rating: 4,
          museum_name: "Hirshhorn Museum",
          museum_slug: "hirshhorn-museum-and-sculpture-garden",
          updated_at: "2026-12-19T00:00:00Z",
        },
      ],
    })
    api.myComments.mockResolvedValue({
      data: [
        {
          id: "c1",
          depth: 0,
          status: "visible",
          content: "Một chủ đề của tôi",
          created_at: "2026-11-01T00:00:00Z",
          museum_name: "Hirshhorn Museum",
          museum_slug: "hirshhorn-museum-and-sculpture-garden",
        },
        {
          id: "c2",
          depth: 2,
          status: "hidden",
          content: "Một trả lời bị ẩn",
          created_at: "2026-11-02T00:00:00Z",
          museum_name: "Somewhere New",
          museum_slug: "somewhere-new",
        },
      ],
      pagination: { limit: 20, offset: 0, total: 31 },
    })
    render(<AccountCommunity />)
    expect(screen.getByLabelText("Đang lấy bài viết của bạn")).toHaveAttribute("aria-busy", "true")

    const rated = await screen.findByRole("region", { name: "Bảo tàng bạn đã chấm" })
    expect(within(rated).getByRole("link")).toHaveAttribute(
      "href",
      "/bao-tang/hirshhorn#so-luu-but"
    )
    expect(within(rated).getByRole("img", { name: "4 trên 5 sao" })).toBeInTheDocument()
    expect(within(rated).getByText("Đáng đi")).toBeInTheDocument()

    const written = screen.getByRole("region", { name: "Bạn đã viết" })
    const [topic, reply] = within(written).getAllByRole("listitem")
    expect(topic).toHaveTextContent("chủ đề, 1 tháng 11, 2026")
    expect(topic).toHaveTextContent("Một chủ đề của tôi")
    expect(reply).toHaveTextContent("trả lời,")
    expect(reply).toHaveAttribute("data-hidden", "true")
    expect(within(reply).getByText(/Ban quản lý bảo tàng đã ẩn bài này/)).toBeInTheDocument()
    // A museum this site has no page name for keeps the name the backend gave.
    expect(within(reply).getByRole("link", { name: "Somewhere New" })).toHaveAttribute(
      "href",
      "/bao-tang/somewhere-new#so-luu-but"
    )
    expect(screen.getByText("Đang hiện 2 bài mới nhất trong 31 bài của bạn.")).toBeInTheDocument()
    expect(api.myRatings).toHaveBeenCalledWith({ limit: 20 })
  })

  it("points to the community page when there is nothing yet, and retries after a failure", async () => {
    api.myRatings.mockRejectedValueOnce(new Error("offline"))
    api.myComments.mockResolvedValue({ data: [], pagination: { limit: 20, offset: 0, total: 0 } })
    render(<AccountCommunity />)
    expect(await screen.findByRole("alert")).toHaveTextContent("Chưa lấy được bài viết của bạn")
    api.myRatings.mockResolvedValue({ data: [] })
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }))
    expect(
      await screen.findByText("Bạn chưa chấm sao hay viết gì vào sổ lưu bút.")
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Mở trang Cộng đồng" })).toHaveAttribute(
      "href",
      "/cong-dong"
    )
  })
})
