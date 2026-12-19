import type { CommentNode, OwnComment } from "@/lib/api/community"
import { community } from "@/lib/api/community"
import {
  EMPTY_SUMMARY,
  addReply,
  asNode,
  averageText,
  changeEntry,
  communityErrorMessage,
  countEntries,
  excerpt,
  findEntry,
  fullDate,
  initials,
  isSignedOut,
  mergeThreads,
  ratingShare,
  removeEntry,
  requestCommunityMuseums,
  resetCommunityMuseums,
  timeAgo,
  withOwnRating,
} from "@/lib/guestbook"
import { afterEach, describe, expect, it, vi } from "vitest"

const { request, ApiClientError } = vi.hoisted(() => {
  class ApiClientError extends Error {
    constructor(
      public code: string,
      message: string,
      public status: number
    ) {
      super(message)
    }
  }
  return { request: vi.fn(), ApiClientError }
})

vi.mock("@/lib/api/client", () => ({ request, ApiClientError }))

afterEach(() => {
  resetCommunityMuseums()
  vi.clearAllMocks()
})

function entry(id: string, change: Partial<CommentNode> = {}): CommentNode {
  return {
    id,
    museum_id: "m1",
    parent_id: null,
    root_id: null,
    depth: 0,
    status: "visible",
    user_id: "u1",
    author_display_name: "Lan",
    content: `Nội dung ${id}`,
    edited_at: null,
    created_at: "2026-12-18T08:00:00Z",
    updated_at: "2026-12-18T08:00:00Z",
    replies: [],
    ...change,
  }
}

describe("rating figures", () => {
  it("writes an average the Vietnamese way and a dash while nobody has rated", () => {
    expect(averageText(4.56)).toBe("4,6")
    expect(averageText(5)).toBe("5,0")
    expect(averageText(null)).toBe("–")
  })

  it("previews the summary as the visitor rates, changes their mind and takes the rating back", () => {
    const first = withOwnRating(EMPTY_SUMMARY, null, 5)
    expect(first).toMatchObject({ average_rating: 5, rating_count: 1 })
    const joined = withOwnRating(
      {
        average_rating: 4,
        rating_count: 2,
        rating_breakdown: { "1": 0, "2": 0, "3": 1, "4": 0, "5": 1 },
      },
      null,
      2
    )
    expect(joined).toMatchObject({ average_rating: 3.33, rating_count: 3 })
    expect(joined.rating_breakdown["2"]).toBe(1)
    const changed = withOwnRating(joined, 2, 4)
    expect(changed).toMatchObject({ average_rating: 4, rating_count: 3 })
    expect(changed.rating_breakdown).toMatchObject({ "2": 0, "4": 1 })
    expect(withOwnRating(first, 5, null)).toEqual(EMPTY_SUMMARY)
    // A summary that never counted this visitor cannot go below nothing.
    expect(withOwnRating(EMPTY_SUMMARY, 3, null).rating_count).toBe(0)
  })

  it("gives each row of the breakdown its share", () => {
    expect(ratingShare(EMPTY_SUMMARY, 5)).toBe(0)
    expect(
      ratingShare(
        {
          average_rating: 4.5,
          rating_count: 4,
          rating_breakdown: { "1": 0, "2": 0, "3": 0, "4": 1, "5": 3 },
        },
        5
      )
    ).toBe(0.75)
  })
})

describe("threads", () => {
  const threads = [
    entry("a", {
      replies: [
        entry("a1", {
          parent_id: "a",
          depth: 1,
          replies: [entry("a2", { parent_id: "a1", depth: 2 })],
        }),
      ],
    }),
    entry("b"),
  ]

  it("puts a reply under its parent at any depth and leaves the original untouched", () => {
    const reply = entry("a3", { parent_id: "a2", depth: 3 })
    const next = addReply(threads, reply)
    expect(findEntry(next, "a2")?.replies).toEqual([reply])
    expect(findEntry(threads, "a2")?.replies).toEqual([])
    expect(findEntry(next, "nowhere")).toBeUndefined()
    expect(countEntries(next)).toBe(5)
  })

  it("changes one entry in place", () => {
    const next = changeEntry(threads, "a1", {
      content: "Đã sửa",
      edited_at: "2026-12-19T00:00:00Z",
    })
    expect(findEntry(next, "a1")).toMatchObject({
      content: "Đã sửa",
      edited_at: "2026-12-19T00:00:00Z",
    })
    expect(findEntry(next, "a2")?.content).toBe("Nội dung a2")
  })

  it("keeps a removed entry as a nameless placeholder while replies hang under it", () => {
    const next = removeEntry(threads, "a1")
    expect(findEntry(next, "a1")).toMatchObject({
      status: "deleted",
      content: null,
      user_id: null,
      author_display_name: null,
    })
    expect(findEntry(next, "a2")?.status).toBe("visible")
    expect(countEntries(next)).toBe(3)
  })

  it("drops a removed entry with no replies, and every placeholder left holding nothing", () => {
    expect(removeEntry(threads, "b").map(({ id }) => id)).toEqual(["a"])
    const hollow = removeEntry(removeEntry(threads, "a1"), "a")
    expect(hollow.map(({ id }) => id)).toEqual(["a", "b"])
    // The last readable reply goes: the two placeholders above it go with it.
    expect(removeEntry(hollow, "a2").map(({ id }) => id)).toEqual(["b"])
  })

  it("adds a later page without repeating threads already shown", () => {
    expect(mergeThreads(threads, [entry("b"), entry("c")]).map(({ id }) => id)).toEqual([
      "a",
      "b",
      "c",
    ])
  })

  it("turns what the author gets back into an entry with no replies yet", () => {
    const own = { ...entry("n"), replies: undefined } as unknown as OwnComment
    expect(asNode(own).replies).toEqual([])
  })
})

describe("names, time and excerpts", () => {
  it("makes a monogram from the first and last word of a name", () => {
    expect(initials("Nguyễn Văn An")).toBe("NA")
    expect(initials("  đức  ")).toBe("Đ")
    expect(initials(null)).toBe("K")
    expect(initials("   ")).toBe("K")
  })

  it("tells how long ago something was written", () => {
    const now = new Date("2026-12-19T12:00:00Z").getTime()
    const ago = (ms: number) => timeAgo(new Date(now - ms).toISOString(), now)
    expect(ago(20_000)).toBe("vừa xong")
    expect(ago(5 * 60_000)).toBe("5 phút trước")
    expect(ago(3 * 3_600_000)).toBe("3 giờ trước")
    expect(ago(30 * 3_600_000)).toBe("hôm qua")
    expect(ago(4 * 86_400_000)).toBe("4 ngày trước")
    expect(timeAgo("2026-11-02T12:00:00", now)).toBe("2 tháng 11, 2026")
    // A clock a little ahead of the server must not read as the future.
    expect(ago(-5_000)).toBe("vừa xong")
    expect(timeAgo("not a date", now)).toBe("")
    expect(fullDate("not a date")).toBe("")
  })

  it("shortens long text at a word and flattens line breaks", () => {
    expect(excerpt("Ngắn\n gọn")).toBe("Ngắn gọn")
    expect(excerpt(null)).toBe("")
    const long = excerpt("một hai ba bốn năm sáu bảy tám chín mười", 20)
    expect(long.endsWith("…")).toBe(true)
    expect(long.length).toBeLessThanOrEqual(21)
    expect(long).toBe("một hai ba bốn năm…")
    expect(excerpt("a".repeat(60), 20)).toBe(`${"a".repeat(20)}…`)
  })
})

describe("problems the visitor is told about", () => {
  it("explains known refusals and falls back to a plain message", () => {
    expect(communityErrorMessage(new ApiClientError("parent_comment_not_found", "x", 404))).toMatch(
      /không còn nữa/
    )
    expect(communityErrorMessage(new ApiClientError("comment_hidden", "x", 403))).toMatch(/ẩn/)
    expect(communityErrorMessage(new ApiClientError("max_reply_depth_exceeded", "x", 400))).toMatch(
      /chủ đề mới/
    )
    expect(communityErrorMessage(new ApiClientError("validation_error", "x", 400))).toMatch(
      /2\.000 ký tự/
    )
    expect(communityErrorMessage(new ApiClientError("teapot", "x", 418))).toBe(
      "Chưa lưu được. Kiểm tra kết nối rồi thử lại."
    )
    expect(communityErrorMessage(new TypeError("Failed to fetch"))).toBe(
      "Chưa lưu được. Kiểm tra kết nối rồi thử lại."
    )
    expect(isSignedOut(new ApiClientError("unauthorized", "x", 401))).toBe(true)
    expect(isSignedOut(new Error("x"))).toBe(false)
  })
})

describe("the six museums as the backend knows them", () => {
  it("asks once, maps backend addresses to this site's and tolerates a missing summary", async () => {
    request.mockResolvedValue({
      data: [
        {
          id: "m-hirsh",
          slug: "hirshhorn-museum-and-sculpture-garden",
          rating_summary: { average_rating: 4.5, rating_count: 2 },
        },
        { id: "m-new", slug: "a-new-museum" },
      ],
    })
    const [first, second] = await Promise.all([
      requestCommunityMuseums(),
      requestCommunityMuseums(),
    ])
    expect(first).toBe(second)
    expect(request).toHaveBeenCalledTimes(1)
    expect(first).toEqual([
      { id: "m-hirsh", slug: "hirshhorn", rating: { average_rating: 4.5, rating_count: 2 } },
      { id: "m-new", slug: "a-new-museum", rating: { average_rating: null, rating_count: 0 } },
    ])
  })

  it("asks again after a failure instead of remembering it", async () => {
    request.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ data: [] })
    await expect(requestCommunityMuseums()).rejects.toThrow("offline")
    await expect(requestCommunityMuseums()).resolves.toEqual([])
    expect(request).toHaveBeenCalledTimes(2)
  })
})

describe("calls to the backend", () => {
  it("reads public figures without a session and signs everything that writes", async () => {
    request.mockResolvedValue({ data: [] })
    await community.museums()
    await community.ratingSummary("m1")
    await community.comments("m1", { limit: 8, offset: 16, sort: "oldest" })
    await community.comments("m1")
    expect(request.mock.calls).toEqual([
      ["/museums?limit=20"],
      ["/museums/m1/rating-summary"],
      ["/museums/m1/comments?limit=8&offset=16&sort=oldest"],
      ["/museums/m1/comments"],
    ])
    request.mockClear()

    await community.rate("m1", 4)
    await community.unrate("m1")
    await community.myRatings({ museumId: "m1", limit: 1 })
    await community.myRatings()
    await community.write("m1", "Xin chào")
    await community.write("m1", "Trả lời", "c1")
    await community.edit("c1", "Đã sửa")
    await community.remove("c1")
    await community.myComments({ limit: 20 })
    expect(request.mock.calls).toEqual([
      ["/museums/m1/rating", { method: "PUT", body: '{"rating":4}' }, true],
      ["/museums/m1/rating", { method: "DELETE" }, true],
      ["/me/ratings?museum_id=m1&limit=1", {}, true],
      ["/me/ratings", {}, true],
      ["/museums/m1/comments", { method: "POST", body: '{"content":"Xin chào"}' }, true],
      [
        "/museums/m1/comments",
        { method: "POST", body: '{"content":"Trả lời","parent_id":"c1"}' },
        true,
      ],
      ["/comments/c1", { method: "PATCH", body: '{"content":"Đã sửa"}' }, true],
      ["/comments/c1", { method: "DELETE" }, true],
      ["/me/comments?limit=20", {}, true],
    ])
  })
})
