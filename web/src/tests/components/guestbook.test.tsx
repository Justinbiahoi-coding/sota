import { Guestbook } from "@/components/community/guestbook"
import type { Viewer } from "@/components/community/use-viewer"
import type { CommentNode } from "@/lib/api/community"
import { resetCommunityMuseums } from "@/lib/guestbook"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const { api, ApiClientError, viewer } = vi.hoisted(() => {
  class ApiClientError extends Error {
    constructor(
      public code: string,
      message: string,
      public status: number
    ) {
      super(message)
    }
  }
  return {
    ApiClientError,
    viewer: { current: { status: "guest" } as Viewer },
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
  }
})

vi.mock("@/lib/api/client", () => ({ ApiClientError, request: vi.fn() }))
vi.mock("@/lib/api/community", () => ({ community: api }))
vi.mock("@/components/community/use-viewer", () => ({ useViewer: () => viewer.current }))
vi.mock("next/navigation", () => ({ usePathname: () => "/bao-tang/hirshhorn" }))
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

const MEMBER: Viewer = { status: "member", id: "u-me", name: "Minh Anh" }
const SUMMARY = {
  average_rating: 4.5,
  rating_count: 2,
  rating_breakdown: { "1": 0, "2": 0, "3": 0, "4": 1, "5": 1 },
}

function entry(id: string, change: Partial<CommentNode> = {}): CommentNode {
  return {
    id,
    museum_id: "m-hirsh",
    parent_id: null,
    root_id: null,
    depth: 0,
    status: "visible",
    user_id: "u-other",
    author_display_name: "Quốc Bảo",
    content: `Nội dung ${id}`,
    edited_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    replies: [],
    ...change,
  }
}

function page(data: CommentNode[], total = data.length) {
  return { data, pagination: { limit: 8, offset: 0, total } }
}

beforeEach(() => {
  viewer.current = { status: "guest" }
  api.museums.mockResolvedValue({
    data: [
      {
        id: "m-hirsh",
        slug: "hirshhorn-museum-and-sculpture-garden",
        rating_summary: { average_rating: 4.5, rating_count: 2 },
      },
    ],
  })
  api.ratingSummary.mockResolvedValue({ data: SUMMARY })
  api.myRatings.mockResolvedValue({ data: [] })
  api.comments.mockResolvedValue(page([]))
})

afterEach(() => {
  cleanup()
  resetCommunityMuseums()
  sessionStorage.clear()
  localStorage.clear()
  vi.resetAllMocks()
})

function open() {
  return render(<Guestbook museumSlug="hirshhorn" museumName="Bảo tàng Hirshhorn" />)
}

const book = () => screen.getByRole("region", { name: "Sổ lưu bút" })
/** The line read out to screen readers after each action. */
const notice = () => book().querySelector("output.sr-only") as HTMLElement
const type = (field: HTMLElement, text: string) =>
  fireEvent.change(field, { target: { value: text } })

describe("Guestbook for a visitor who is not signed in", () => {
  it("shows the score and the conversation, and asks to sign in before rating or replying", async () => {
    api.comments.mockResolvedValue(
      page([
        entry("t1", {
          content: "Vòng tròn tầng hai rất đẹp.",
          replies: [
            entry("r1", {
              parent_id: "t1",
              depth: 1,
              content: "Đồng ý!",
              author_display_name: null,
              edited_at: "2026-12-18T00:00:00Z",
            }),
          ],
        }),
      ])
    )
    open()
    expect(screen.getByRole("list", { name: "Đang mở sổ lưu bút" })).toHaveAttribute(
      "aria-busy",
      "true"
    )

    expect(await screen.findByText("Vòng tròn tầng hai rất đẹp.")).toBeInTheDocument()
    const score = screen.getByRole("complementary", { name: "Điểm đánh giá" })
    expect(within(score).getByText("4,5")).toBeInTheDocument()
    expect(within(score).getByText("2 lượt chấm")).toBeInTheDocument()
    expect(within(score).getByRole("img", { name: "4,5 trên 5 sao" })).toBeInTheDocument()
    expect(within(score).getByRole("list", { name: "Số lượt chấm theo số sao" }).textContent).toBe(
      "5 sao14 sao13 sao02 sao01 sao0"
    )
    expect(screen.getByText("1 chủ đề")).toBeInTheDocument()

    // A reply by someone without a display name still reads as a person, and says it was edited.
    const reply = screen.getByRole("article", { name: "Bình luận của Khách tham quan" })
    expect(within(reply).getByText(/đã sửa/)).toBeInTheDocument()

    const signIn = "/dang-nhap?next=%2Fbao-tang%2Fhirshhorn%23so-luu-but"
    expect(screen.getByRole("link", { name: "Đăng nhập" })).toHaveAttribute("href", signIn)
    expect(screen.getByRole("link", { name: "Tạo tài khoản" })).toHaveAttribute(
      "href",
      signIn.replace("dang-nhap", "dang-ky")
    )
    expect(screen.getAllByRole("link", { name: "Trả lời" })[0]).toHaveAttribute("href", signIn)
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument()
    expect(api.myRatings).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("radio", { name: "4 sao: Đáng đi" }))
    expect(api.rate).not.toHaveBeenCalled()
    expect(notice()).toHaveTextContent("Đăng nhập để chấm sao và viết vào sổ.")
    expect(screen.getByRole("radio", { name: "4 sao: Đáng đi" })).not.toBeChecked()
  })

  it("invites the first line when the book is empty and says so when nobody has rated", async () => {
    api.ratingSummary.mockResolvedValue({
      data: {
        average_rating: null,
        rating_count: 0,
        rating_breakdown: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
      },
    })
    open()
    expect(await screen.findByText(/Trang đầu của sổ còn trống/)).toHaveTextContent(
      "Đăng nhập để viết dòng đầu tiên."
    )
    expect(screen.getByText("Hãy là người chấm đầu tiên.")).toBeInTheDocument()
    expect(screen.getByRole("img", { name: "Chưa có đánh giá" })).toBeInTheDocument()
    expect(screen.queryByRole("group", { name: "Thứ tự chủ đề" })).not.toBeInTheDocument()
  })

  it("stays closed without a backend and opens on a second try", async () => {
    api.museums.mockRejectedValueOnce(new Error("offline"))
    open()
    expect(await screen.findByText(/Sổ lưu bút đang tạm đóng/)).toBeInTheDocument()
    expect(book()).toHaveAttribute("data-status", "closed")
    fireEvent.click(screen.getByRole("button", { name: "Mở lại" }))
    await waitFor(() => expect(book()).toHaveAttribute("data-status", "open"))
  })

  it("stays closed for a museum the backend does not have", async () => {
    render(<Guestbook museumSlug="lich-su-tu-nhien" museumName="Bảo tàng Lịch sử Tự nhiên" />)
    expect(await screen.findByText(/Sổ lưu bút đang tạm đóng/)).toBeInTheDocument()
    expect(api.comments).not.toHaveBeenCalled()
  })

  it("shows what stands in for an entry that was removed or hidden but still has replies", async () => {
    api.comments.mockResolvedValue(
      page([
        entry("gone", {
          status: "deleted",
          content: null,
          user_id: null,
          author_display_name: null,
          replies: [entry("r1", { parent_id: "gone", depth: 1 })],
        }),
        entry("hid", {
          status: "hidden",
          content: null,
          user_id: null,
          author_display_name: null,
          replies: [entry("r2", { parent_id: "hid", depth: 1 })],
        }),
      ])
    )
    open()
    expect(await screen.findByText("Người viết đã xóa bình luận này.")).toBeInTheDocument()
    expect(screen.getByText("Ban quản lý bảo tàng đã ẩn bình luận này.")).toBeInTheDocument()
    expect(screen.getAllByRole("list", { name: "Các trả lời" })).toHaveLength(2)
  })
})

describe("Guestbook for a member", () => {
  beforeEach(() => {
    viewer.current = MEMBER
  })

  it("loads the member's own rating, changes it at once and takes it back", async () => {
    api.myRatings.mockResolvedValue({ data: [{ rating: 5 }] })
    api.rate.mockResolvedValue({ data: { rating: 3 } })
    api.unrate.mockResolvedValue({})
    open()
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "5 sao: Nhất định phải đi" })).toBeChecked()
    )
    expect(api.myRatings).toHaveBeenCalledWith({ museumId: "m-hirsh", limit: 1 })
    expect(screen.getByRole("group", { name: "Bạn đã chấm" })).toBeInTheDocument()

    api.ratingSummary.mockResolvedValue({
      data: {
        average_rating: 3.5,
        rating_count: 2,
        rating_breakdown: { "1": 0, "2": 0, "3": 1, "4": 1, "5": 0 },
      },
    })
    fireEvent.click(screen.getByRole("radio", { name: "3 sao: Ổn" }))
    // The figure moves before the backend answers.
    expect(screen.getByText("3,5")).toBeInTheDocument()
    await waitFor(() => expect(notice()).toHaveTextContent("Đã ghi 3 sao của bạn."))
    expect(api.rate).toHaveBeenCalledWith("m-hirsh", 3)

    api.ratingSummary.mockResolvedValue({
      data: {
        average_rating: 4,
        rating_count: 1,
        rating_breakdown: { "1": 0, "2": 0, "3": 0, "4": 1, "5": 0 },
      },
    })
    fireEvent.click(screen.getByRole("button", { name: "Bỏ đánh giá của tôi" }))
    await waitFor(() => expect(notice()).toHaveTextContent("Đã bỏ đánh giá của bạn."))
    expect(api.unrate).toHaveBeenCalledWith("m-hirsh")
    expect(screen.getByText("1 lượt chấm")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Bỏ đánh giá của tôi" })).not.toBeInTheDocument()
  })

  it("puts the figures back when a rating cannot be saved, and asks to sign in again when the session ran out", async () => {
    const onChange = vi.fn()
    api.rate.mockRejectedValueOnce(new Error("offline"))
    render(<Guestbook museumSlug="hirshhorn" museumName="Bảo tàng Hirshhorn" onChange={onChange} />)
    fireEvent.click(await screen.findByRole("radio", { name: "1 sao: Chưa ưng" }))
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Chưa lưu được. Kiểm tra kết nối rồi thử lại."
    )
    expect(screen.getByText("4,5")).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "1 sao: Chưa ưng" })).not.toBeChecked()
    expect(onChange).not.toHaveBeenCalled()

    api.rate.mockRejectedValueOnce(new ApiClientError("unauthorized", "x", 401))
    fireEvent.click(screen.getByRole("radio", { name: "2 sao: Tạm được" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Phiên đăng nhập đã hết")
    expect(notice()).toHaveTextContent("Đăng nhập để chấm sao và viết vào sổ.")
  })

  it("previews the word for a star under the pointer", async () => {
    open()
    const star = (await screen.findByRole("radio", { name: "4 sao: Đáng đi" })).closest(
      "label"
    ) as HTMLElement
    expect(screen.getByText("Chạm vào một ngôi sao")).toBeInTheDocument()
    fireEvent.pointerEnter(star)
    expect(
      screen.getByRole("group", { name: "Bạn chấm mấy sao?" }).querySelector("output")
    ).toHaveTextContent("Đáng đi")
    expect(star).toHaveAttribute("data-lit", "true")
    fireEvent.pointerLeave(star.parentElement as HTMLElement)
    expect(screen.getByText("Chạm vào một ngôi sao")).toBeInTheDocument()
  })

  it("writes the first line, keeps a draft until it is sent and tells the page above", async () => {
    const onChange = vi.fn()
    api.write.mockResolvedValue({
      data: {
        ...entry("new", {
          user_id: "u-me",
          author_display_name: "Minh Anh",
          content: "Dòng đầu tiên.",
        }),
        replies: undefined,
      },
    })
    render(<Guestbook museumSlug="hirshhorn" museumName="Bảo tàng Hirshhorn" onChange={onChange} />)
    expect(await screen.findByText(/Dòng đầu tiên là của bạn/)).toBeInTheDocument()
    expect(screen.getByText("Ký tên: Minh Anh")).toBeInTheDocument()

    const field = screen.getByRole("textbox", { name: "Viết vào sổ lưu bút" })
    const send = screen.getByRole("button", { name: "Ghi vào sổ" })
    expect(send).toBeDisabled()
    fireEvent.click(screen.getByRole("button", { name: "Thứ khiến mình đứng lại lâu nhất là…" }))
    expect(field).toHaveValue("Thứ khiến mình đứng lại lâu nhất là ")
    expect(field).toHaveFocus()
    type(field, "  Dòng đầu tiên.  ")
    expect(sessionStorage.getItem("sota-guestbook-draft:hirshhorn")).toBe("  Dòng đầu tiên.  ")
    fireEvent.click(send)

    const mine = await screen.findByRole("article", { name: "Bình luận của Minh Anh" })
    expect(api.write).toHaveBeenCalledWith("m-hirsh", "Dòng đầu tiên.", undefined)
    expect(within(mine).getByText("Bạn")).toBeInTheDocument()
    expect(within(mine).getByRole("button", { name: "Sửa" })).toBeInTheDocument()
    expect(mine.closest("li")).toHaveAttribute("data-fresh", "true")
    expect(screen.getByText("1 chủ đề")).toBeInTheDocument()
    expect(field).toHaveValue("")
    expect(sessionStorage.getItem("sota-guestbook-draft:hirshhorn")).toBeNull()
    expect(notice()).toHaveTextContent("Đã ghi vào sổ.")
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("brings back a draft left before signing in and sends with Ctrl+Enter", async () => {
    sessionStorage.setItem("sota-guestbook-draft:hirshhorn", "Viết dở từ trước")
    api.write.mockResolvedValue({
      data: entry("new", { user_id: "u-me", content: "Viết dở từ trước" }),
    })
    open()
    const field = await screen.findByRole("textbox", { name: "Viết vào sổ lưu bút" })
    await waitFor(() => expect(field).toHaveValue("Viết dở từ trước"))
    expect(screen.queryByText("Chưa biết mở lời thế nào?")).not.toBeInTheDocument()
    fireEvent.keyDown(field, { key: "Enter", ctrlKey: true })
    await waitFor(() =>
      expect(api.write).toHaveBeenCalledWith("m-hirsh", "Viết dở từ trước", undefined)
    )
  })

  it("counts down near the limit and refuses text that is too long", async () => {
    open()
    const field = await screen.findByRole("textbox", { name: "Viết vào sổ lưu bút" })
    type(field, "a".repeat(1900))
    expect(screen.getByText("Còn 100 ký tự")).toBeInTheDocument()
    type(field, "a".repeat(2003))
    expect(screen.getByText("Dài quá 3 ký tự")).toBeInTheDocument()
    expect(field).toHaveAttribute("aria-invalid", "true")
    expect(screen.getByRole("button", { name: "Ghi vào sổ" })).toBeDisabled()
  })

  it("tells a member without a display name how their entries will be signed", async () => {
    viewer.current = { status: "member", id: "u-me", name: null }
    open()
    expect(await screen.findByText("Ký tên: Khách tham quan")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Đặt tên trong trang tài khoản" })).toHaveAttribute(
      "href",
      "/tai-khoan"
    )
  })

  it("replies inside a thread, and keeps what was typed when the entry answered has just gone", async () => {
    api.comments.mockResolvedValue(page([entry("t1", { content: "Chủ đề gốc" })]))
    open()
    const thread = (await screen.findByText("Chủ đề gốc")).closest("li") as HTMLElement
    fireEvent.click(within(thread).getByRole("button", { name: "Trả lời" }))
    const field = within(thread).getByRole("textbox", { name: "Viết trả lời" })
    expect(field).toHaveFocus()

    api.write.mockRejectedValueOnce(new ApiClientError("parent_comment_not_found", "x", 404))
    type(field, "Câu trả lời của mình")
    fireEvent.click(within(thread).getByRole("button", { name: "Gửi trả lời" }))
    expect(await within(thread).findByRole("alert")).toHaveTextContent(
      "Phần bạn viết vẫn được giữ lại."
    )
    expect(field).toHaveValue("Câu trả lời của mình")
    // The book is read again, since the backend knows something this page did not.
    await waitFor(() => expect(api.comments).toHaveBeenCalledTimes(2))

    api.write.mockResolvedValueOnce({
      data: entry("r1", {
        parent_id: "t1",
        depth: 1,
        user_id: "u-me",
        author_display_name: "Minh Anh",
        content: "Câu trả lời của mình",
      }),
    })
    fireEvent.click(within(thread).getByRole("button", { name: "Gửi trả lời" }))
    const replies = await within(thread).findByRole("list", { name: "Trả lời Quốc Bảo" })
    expect(within(replies).getByText("Câu trả lời của mình")).toBeInTheDocument()
    expect(api.write).toHaveBeenLastCalledWith("m-hirsh", "Câu trả lời của mình", "t1")
    expect(within(thread).queryByRole("textbox")).not.toBeInTheDocument()
    expect(notice()).toHaveTextContent("Đã gửi trả lời.")
    expect(screen.getByText("1 chủ đề")).toBeInTheDocument()
  })

  it("closes an empty reply with Escape or with the cancel button", async () => {
    api.comments.mockResolvedValue(page([entry("t1")]))
    open()
    const reply = await screen.findByRole("button", { name: "Trả lời" })
    fireEvent.click(reply)
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Viết trả lời" }), { key: "Escape" })
    expect(screen.queryByRole("textbox", { name: "Viết trả lời" })).not.toBeInTheDocument()
    fireEvent.click(reply)
    expect(reply).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(screen.getByRole("button", { name: "Thôi" }))
    expect(screen.queryByRole("textbox", { name: "Viết trả lời" })).not.toBeInTheDocument()
    fireEvent.click(reply)
    fireEvent.click(reply)
    expect(screen.queryByRole("textbox", { name: "Viết trả lời" })).not.toBeInTheDocument()
  })

  it("folds long runs of replies, names who a deep reply answers and stops offering replies at the last level", async () => {
    const chain = entry("d5", { parent_id: "d4", depth: 5, content: "Tầng cuối" })
    const deep = [4, 3, 2].reduce(
      (below, depth) =>
        entry(`d${depth}`, {
          parent_id: `d${depth - 1}`,
          depth,
          author_display_name: `Người ${depth}`,
          replies: [below],
        }),
      chain
    )
    api.comments.mockResolvedValue(
      page([
        entry("t1", {
          replies: [
            entry("d1", {
              parent_id: "t1",
              depth: 1,
              author_display_name: "Người 1",
              replies: [deep],
            }),
            entry("x2", { parent_id: "t1", depth: 1, content: "Trả lời thứ hai" }),
            entry("x3", {
              parent_id: "t1",
              depth: 1,
              content: "Trả lời thứ ba",
              replies: [entry("x4", { parent_id: "x3", depth: 2, content: "Và một câu nữa" })],
            }),
          ],
        }),
      ])
    )
    open()
    expect(await screen.findByText("Trả lời thứ hai")).toBeInTheDocument()
    expect(screen.queryByText("Trả lời thứ ba")).not.toBeInTheDocument()
    expect(screen.getByText(/trả lời Người 1,/)).toBeInTheDocument()

    const last = screen.getByText("Tầng cuối").closest("article") as HTMLElement
    expect(within(last).queryByRole("button", { name: "Trả lời" })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Xem thêm 2 trả lời" }))
    expect(screen.getByText("Và một câu nữa")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Xem thêm/ })).not.toBeInTheDocument()
  })

  it("edits the member's own entry and marks it as edited", async () => {
    api.comments.mockResolvedValue(
      page([
        entry("mine", { user_id: "u-me", author_display_name: "Minh Anh", content: "Bản đầu" }),
      ])
    )
    api.edit.mockResolvedValue({ data: { content: "Bản mới", edited_at: "2026-12-19T01:00:00Z" } })
    open()
    fireEvent.click(await screen.findByRole("button", { name: "Sửa" }))
    const field = screen.getByRole("textbox", { name: "Sửa bình luận" })
    expect(field).toHaveValue("Bản đầu")
    // Nothing changed yet: there is nothing to save.
    expect(screen.getByRole("button", { name: "Lưu thay đổi" })).toBeDisabled()
    type(field, "Bản mới")
    fireEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }))
    expect(await screen.findByText("Bản mới", { selector: "p" })).toBeInTheDocument()
    expect(api.edit).toHaveBeenCalledWith("mine", "Bản mới")
    expect(screen.getByText(/đã sửa/)).toBeInTheDocument()
    expect(screen.queryByRole("textbox", { name: "Sửa bình luận" })).not.toBeInTheDocument()
  })

  it("explains when an entry was hidden by the museum while the member was editing it", async () => {
    api.comments.mockResolvedValue(page([entry("mine", { user_id: "u-me", content: "Bản đầu" })]))
    api.edit.mockRejectedValue(new ApiClientError("comment_hidden", "x", 403))
    open()
    fireEvent.click(await screen.findByRole("button", { name: "Sửa" }))
    type(screen.getByRole("textbox", { name: "Sửa bình luận" }), "Bản khác")
    fireEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("đã bị ban quản lý ẩn")
    await waitFor(() => expect(api.comments).toHaveBeenCalledTimes(2))
  })

  it("asks before deleting, lets the member keep the entry, then removes it", async () => {
    api.comments.mockResolvedValue(
      page([entry("mine", { user_id: "u-me", content: "Sẽ xóa" }), entry("other")])
    )
    api.remove.mockResolvedValue({})
    open()
    fireEvent.click(await screen.findByRole("button", { name: "Xóa" }))
    const confirm = screen.getByRole("group", { name: "Xác nhận xóa bình luận" })
    expect(confirm).toHaveTextContent("Xóa bình luận này?")
    fireEvent.click(within(confirm).getByRole("button", { name: "Giữ lại" }))
    expect(api.remove).not.toHaveBeenCalled()
    expect(screen.getByText("Sẽ xóa")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Xóa" }))
    fireEvent.click(
      within(screen.getByRole("group", { name: "Xác nhận xóa bình luận" })).getByRole("button", {
        name: "Xóa",
      })
    )
    await waitFor(() => expect(screen.queryByText("Sẽ xóa")).not.toBeInTheDocument())
    expect(api.remove).toHaveBeenCalledWith("mine")
    expect(screen.getByText("1 chủ đề")).toBeInTheDocument()
    expect(notice()).toHaveTextContent("Đã xóa bình luận.")
  })

  it("leaves a placeholder when the deleted entry has replies, and treats one already gone as removed", async () => {
    api.comments.mockResolvedValue(
      page([
        entry("mine", {
          user_id: "u-me",
          content: "Có trả lời bên dưới",
          replies: [entry("r1", { parent_id: "mine", depth: 1, content: "Trả lời còn lại" })],
        }),
        entry("mine2", { user_id: "u-me", content: "Đã mất ở máy chủ" }),
      ])
    )
    api.remove
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new ApiClientError("not_found", "x", 404))
    open()
    const first = (await screen.findByText("Có trả lời bên dưới")).closest("article") as HTMLElement
    fireEvent.click(within(first).getByRole("button", { name: "Xóa" }))
    expect(screen.getByRole("group", { name: "Xác nhận xóa bình luận" })).toHaveTextContent(
      "Các trả lời bên dưới vẫn ở lại."
    )
    fireEvent.click(
      within(screen.getByRole("group", { name: "Xác nhận xóa bình luận" })).getByRole("button", {
        name: "Xóa",
      })
    )
    expect(await screen.findByText("Người viết đã xóa bình luận này.")).toBeInTheDocument()
    expect(screen.getByText("Trả lời còn lại")).toBeInTheDocument()
    expect(screen.getByText("2 chủ đề")).toBeInTheDocument()

    const second = screen.getByText("Đã mất ở máy chủ").closest("article") as HTMLElement
    fireEvent.click(within(second).getByRole("button", { name: "Xóa" }))
    fireEvent.click(
      within(screen.getByRole("group", { name: "Xác nhận xóa bình luận" })).getByRole("button", {
        name: "Xóa",
      })
    )
    await waitFor(() => expect(screen.queryByText("Đã mất ở máy chủ")).not.toBeInTheDocument())
    expect(screen.getByText("1 chủ đề")).toBeInTheDocument()
  })

  it("keeps the entry and says why when deleting fails", async () => {
    api.comments.mockResolvedValue(
      page([entry("mine", { user_id: "u-me", content: "Không xóa được" })])
    )
    api.remove.mockRejectedValue(new ApiClientError("comment_hidden", "x", 403))
    open()
    fireEvent.click(await screen.findByRole("button", { name: "Xóa" }))
    fireEvent.click(
      within(screen.getByRole("group", { name: "Xác nhận xóa bình luận" })).getByRole("button", {
        name: "Xóa",
      })
    )
    await waitFor(() => expect(notice()).toHaveTextContent("đã bị ban quản lý ẩn"))
    expect(screen.getByText("Không xóa được")).toBeInTheDocument()
  })

  it("turns the page for older threads and reorders them", async () => {
    api.comments.mockResolvedValueOnce(page([entry("t1", { content: "Mới nhất" })], 3))
    open()
    expect(await screen.findByText("3 chủ đề")).toBeInTheDocument()

    api.comments.mockRejectedValueOnce(new Error("offline"))
    fireEvent.click(screen.getByRole("button", { name: "Lật trang sau (còn 2 chủ đề)" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Chưa tải được thêm.")

    api.comments.mockResolvedValueOnce(
      page([entry("t1", { content: "Mới nhất" }), entry("t2", { content: "Cũ hơn" })], 3)
    )
    fireEvent.click(screen.getByRole("button", { name: "Lật trang sau (còn 2 chủ đề)" }))
    expect(await screen.findByText("Cũ hơn")).toBeInTheDocument()
    expect(api.comments).toHaveBeenLastCalledWith("m-hirsh", {
      limit: 8,
      offset: 1,
      sort: "newest",
    })
    expect(screen.getAllByText("Mới nhất", { selector: "p" })).toHaveLength(1)
    expect(screen.getByRole("button", { name: "Lật trang sau (còn 1 chủ đề)" })).toBeInTheDocument()

    api.comments.mockResolvedValueOnce(page([entry("t3", { content: "Cũ nhất trong sổ" })], 1))
    fireEvent.click(screen.getByRole("button", { name: "Cũ nhất" }))
    expect(await screen.findByText("Cũ nhất trong sổ")).toBeInTheDocument()
    expect(api.comments).toHaveBeenLastCalledWith("m-hirsh", { limit: 8, sort: "oldest" })
    expect(screen.getByRole("button", { name: "Cũ nhất" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.queryByRole("button", { name: /Lật trang sau/ })).not.toBeInTheDocument()

    const calls = api.comments.mock.calls.length
    fireEvent.click(screen.getByRole("button", { name: "Cũ nhất" }))
    expect(api.comments).toHaveBeenCalledTimes(calls)

    api.comments.mockRejectedValueOnce(new Error("offline"))
    fireEvent.click(screen.getByRole("button", { name: "Mới nhất" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Chưa tải được thêm.")
  })

  it("adds a new thread at the end when the oldest come first", async () => {
    api.comments.mockResolvedValueOnce(page([entry("t1", { content: "Đầu sổ" })]))
    api.comments.mockResolvedValueOnce(page([entry("t1", { content: "Đầu sổ" })]))
    api.write.mockResolvedValue({ data: entry("new", { user_id: "u-me", content: "Cuối sổ" }) })
    open()
    fireEvent.click(await screen.findByRole("button", { name: "Cũ nhất" }))
    await waitFor(() => expect(api.comments).toHaveBeenCalledTimes(2))
    type(screen.getByRole("textbox", { name: "Viết vào sổ lưu bút" }), "Cuối sổ")
    fireEvent.click(screen.getByRole("button", { name: "Ghi vào sổ" }))
    await screen.findByText("Cuối sổ", { selector: "p" })
    const texts = Array.from(
      screen
        .getByRole("list", { name: "Các chủ đề trong sổ" })
        .querySelectorAll(".sota-entry__text")
    ).map((p) => p.textContent)
    expect(texts).toEqual(["Đầu sổ", "Cuối sổ"])
  })

  it("holds the place of the composer while it is still finding out who is reading", async () => {
    viewer.current = { status: "checking" }
    const { container } = open()
    await waitFor(() => expect(book()).toHaveAttribute("data-status", "open"))
    expect(container.querySelector(".sota-pen--waiting")).not.toBeNull()
    expect(screen.queryByRole("link", { name: "Đăng nhập" })).not.toBeInTheDocument()
  })

  it("supports social helpful/save/share actions, exhibit reference cards, and filtering", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    api.comments.mockResolvedValue(
      page([
        entry("e1", {
          content: "Tượng Rodin đứng giữa vườn rất ấn tượng.",
          author_display_name: "Minh Anh",
          replies: [entry("r1", { parent_id: "e1", depth: 1, content: "Mình cũng thích!" })],
        }),
        entry("e2", {
          content: "Đi buổi sáng vắng người hơn nhiều.",
          author_display_name: "Quốc Bảo",
        }),
      ])
    )
    open()
    expect(await screen.findByText("Tượng Rodin đứng giữa vườn rất ấn tượng.")).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Xem hiện vật Những người dân thành Calais" })
    ).toBeInTheDocument()

    const firstArticle = screen.getByRole("article", { name: "Bình luận của Minh Anh" })
    fireEvent.click(within(firstArticle).getByRole("button", { name: "Hữu ích" }))
    expect(within(firstArticle).getByRole("button", { name: "Hữu ích (1)" })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    fireEvent.click(within(firstArticle).getByRole("button", { name: "Lưu" }))
    expect(within(firstArticle).getByRole("button", { name: "Đã lưu" })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    fireEvent.click(within(firstArticle).getByRole("button", { name: "Chia sẻ" }))
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("#binh-luan-e1"))

    // Filter by saved posts
    const filters = screen.getByLabelText("Lọc thảo luận")
    fireEvent.click(within(filters).getByRole("button", { name: "Đã lưu (1)" }))
    expect(screen.getByText("Tượng Rodin đứng giữa vườn rất ấn tượng.")).toBeInTheDocument()
    expect(screen.queryByText("Đi buổi sáng vắng người hơn nhiều.")).not.toBeInTheDocument()

    // Filter by search query
    fireEvent.click(within(filters).getByRole("button", { name: "Tất cả" }))
    fireEvent.change(screen.getByRole("searchbox", { name: "Tìm trong thảo luận" }), {
      target: { value: "buổi sáng" },
    })
    expect(screen.queryByText("Tượng Rodin đứng giữa vườn rất ấn tượng.")).not.toBeInTheDocument()
    expect(screen.getByText("Đi buổi sáng vắng người hơn nhiều.")).toBeInTheDocument()

    // No matches shows clear filter button
    fireEvent.change(screen.getByRole("searchbox", { name: "Tìm trong thảo luận" }), {
      target: { value: "khong-ton-tai" },
    })
    expect(screen.getByText("Không có bài viết nào khớp bộ lọc hiện tại.")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }))
    expect(screen.getByText("Tượng Rodin đứng giữa vườn rất ấn tượng.")).toBeInTheDocument()
  })

  it("inserts an exhibit mention into the composer when clicking sidebar or chip buttons", async () => {
    open()
    const field = await screen.findByRole("textbox", { name: "Viết vào sổ lưu bút" })
    const mentions = screen.getByLabelText("Nhắc đến hiện vật tiêu biểu")
    fireEvent.click(within(mentions).getByRole("button", { name: /Những người dân thành Calais/ }))
    expect(field).toHaveValue("Nhắc đến Những người dân thành Calais: ")

    const sidebar = screen.getByRole("region", {
      name: "Điểm nhấn đáng bàn luận tại Bảo tàng Hirshhorn",
    })
    fireEvent.click(within(sidebar).getAllByRole("button", { name: "Nhắc trong bài" })[1])
    await waitFor(() =>
      expect(field.getAttribute("value") ?? (field as HTMLTextAreaElement).value).toContain(
        "Nhắc đến Những người dân thành Calais:"
      )
    )
  })
})
