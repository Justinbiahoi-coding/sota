// @vitest-environment jsdom
import type { CommentNode } from "@/lib/api/community"
import {
  avatarPalette,
  filterThreads,
  loadBookmarkedIds,
  loadHelpfulIds,
  matchMuseumHighlight,
  toggleBookmark,
  toggleHelpful,
} from "@/lib/community-social"
import { afterEach, describe, expect, it } from "vitest"

function node(id: string, content: string, change: Partial<CommentNode> = {}): CommentNode {
  return {
    id,
    museum_id: "m1",
    parent_id: null,
    root_id: null,
    depth: 0,
    status: "visible",
    user_id: "u1",
    author_display_name: "Lan Anh",
    content,
    edited_at: null,
    created_at: "2026-12-19T00:00:00Z",
    updated_at: "2026-12-19T00:00:00Z",
    replies: [],
    ...change,
  }
}

afterEach(() => {
  localStorage.clear()
})

describe("community-social storage helpers", () => {
  it("persists helpful and bookmark toggles cleanly", () => {
    expect(loadHelpfulIds().size).toBe(0)
    expect(toggleHelpful("c1").has("c1")).toBe(true)
    expect(loadHelpfulIds().has("c1")).toBe(true)
    expect(toggleHelpful("c1").has("c1")).toBe(false)

    expect(loadBookmarkedIds().size).toBe(0)
    expect(toggleBookmark("c2").has("c2")).toBe(true)
    expect(loadBookmarkedIds().has("c2")).toBe(true)
    expect(toggleBookmark("c2").has("c2")).toBe(false)
  })

  it("ignores malformed localStorage data", () => {
    localStorage.setItem("sota-community-helpful", "{not-json")
    expect(loadHelpfulIds().size).toBe(0)
    localStorage.setItem("sota-community-bookmarks", JSON.stringify({ not: "array" }))
    expect(loadBookmarkedIds().size).toBe(0)
  })
})

describe("avatarPalette", () => {
  it("returns deterministic archival pigments for the same seed", () => {
    expect(avatarPalette("Minh Anh")).toEqual(avatarPalette("Minh Anh"))
    expect(avatarPalette("")).toEqual(avatarPalette("K"))
    expect(avatarPalette("Quốc Bảo")).toHaveProperty("bg")
    expect(avatarPalette("Quốc Bảo")).toHaveProperty("fg")
    expect(avatarPalette("Quốc Bảo")).toHaveProperty("border")
  })
})

describe("matchMuseumHighlight", () => {
  it("detects diacritic-insensitive highlight mentions and aliases", () => {
    expect(matchMuseumHighlight("lich-su-tu-nhien", "Mình rất thích kim cuong hope!")?.name).toBe(
      "Kim cương Hope"
    )
    expect(matchMuseumHighlight("lich-su-tu-nhien", "Bộ xương T. rex quá ấn tượng.")?.name).toBe(
      "The Nation’s T. rex"
    )
    expect(
      matchMuseumHighlight("hang-khong-vu-tru", "Nhìn khoang apollo 11 xúc động thật.")?.name
    ).toBe("Khoang chỉ huy Columbia")
    expect(
      matchMuseumHighlight("nghe-thuat-chau-a", "Phòng chim công ánh sáng đẹp lắm.")?.name
    ).toBe("Phòng Chim Công")
    expect(
      matchMuseumHighlight("hirshhorn", "Tượng Rodin đứng giữa vườn thật yên tĩnh.")?.name
    ).toBe("Những người dân thành Calais")
    expect(matchMuseumHighlight("hirshhorn", "Hôm nay đi dạo thấy trời đẹp.")).toBeNull()
    expect(matchMuseumHighlight("hirshhorn", null)).toBeNull()
  })
})

describe("filterThreads", () => {
  const sample = [
    node("t1", "Xem T. rex ở tầng một rất thích.", {
      author_display_name: "Minh Anh",
      replies: [node("r1", "Đồng ý với bạn về khủng long!", { parent_id: "t1", depth: 1 })],
    }),
    node("t2", "Kim cương Hope sáng rực dưới ánh đèn.", {
      author_display_name: "Quốc Bảo",
    }),
    node("t3", "Gửi xe ở đường Constitution tiện nhất.", {
      author_display_name: "Thu Hà",
    }),
  ]

  it("filters by query, discussion state, bookmarks, and exhibit keyword", () => {
    expect(filterThreads(sample, "", "all", new Set()).map((n) => n.id)).toEqual(["t1", "t2", "t3"])
    expect(filterThreads(sample, "", "discussed", new Set()).map((n) => n.id)).toEqual(["t1"])
    expect(filterThreads(sample, "", "saved", new Set(["t2"])).map((n) => n.id)).toEqual(["t2"])
    expect(filterThreads(sample, "khung long", "all", new Set()).map((n) => n.id)).toEqual(["t1"])
    expect(filterThreads(sample, "quoc bao", "all", new Set()).map((n) => n.id)).toEqual(["t2"])
    expect(filterThreads(sample, "", "Kim cương Hope", new Set()).map((n) => n.id)).toEqual(["t2"])
  })
})
