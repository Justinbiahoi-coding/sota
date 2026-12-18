import { ApiClientError } from "@/lib/api/client"
import type {
  CommentNode,
  FullRatingSummary,
  OwnComment,
  RatedMuseum,
  RatingBreakdown,
} from "@/lib/api/community"
import { community } from "@/lib/api/community"
import { shopMuseumSlug } from "@/lib/shop-discovery"

export const STARS = [1, 2, 3, 4, 5] as const
/** What each number of stars means, in a visitor's words. */
export const RATING_WORDS = [
  "",
  "Chưa ưng",
  "Tạm được",
  "Ổn",
  "Đáng đi",
  "Nhất định phải đi",
] as const
export const COMMENT_MAX_DEPTH = 5
export const COMMENT_MAX_LENGTH = 2000
export const THREADS_PER_PAGE = 8
/** Replies shown under an entry before the rest is folded away. */
export const REPLIES_SHOWN = 2
export const ANONYMOUS = "Khách tham quan"

export const EMPTY_SUMMARY: FullRatingSummary = {
  average_rating: null,
  rating_count: 0,
  rating_breakdown: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
}

/** 4.6 is written "4,6" in Vietnamese; a whole number keeps one decimal so the figure does not jump in width. */
export function averageText(average: number | null) {
  return average === null ? "–" : average.toFixed(1).replace(".", ",")
}

/** The summary as it will read once the visitor's own rating changes from `before` to `after` (null for none). */
export function withOwnRating(
  summary: FullRatingSummary,
  before: number | null,
  after: number | null
): FullRatingSummary {
  const breakdown = { ...summary.rating_breakdown }
  const key = (stars: number) => String(stars) as keyof RatingBreakdown
  if (before) breakdown[key(before)] = Math.max(0, breakdown[key(before)] - 1)
  if (after) breakdown[key(after)] += 1
  const count = STARS.reduce((sum, stars) => sum + breakdown[key(stars)], 0)
  const total = STARS.reduce((sum, stars) => sum + stars * breakdown[key(stars)], 0)
  return {
    average_rating: count ? Math.round((total / count) * 100) / 100 : null,
    rating_count: count,
    rating_breakdown: breakdown,
  }
}

/** Share of all ratings that gave this many stars, from 0 to 1. */
export function ratingShare(summary: FullRatingSummary, stars: number) {
  return summary.rating_count
    ? summary.rating_breakdown[String(stars) as keyof RatingBreakdown] / summary.rating_count
    : 0
}

export function asNode(comment: OwnComment): CommentNode {
  return { ...comment, replies: [] }
}

function mapEntries(
  entries: CommentNode[],
  change: (entry: CommentNode) => CommentNode
): CommentNode[] {
  return entries.map((entry) => change({ ...entry, replies: mapEntries(entry.replies, change) }))
}

/** Puts a reply under its parent, after the replies already there. */
export function addReply(threads: CommentNode[], reply: CommentNode) {
  return mapEntries(threads, (entry) =>
    entry.id === reply.parent_id ? { ...entry, replies: [...entry.replies, reply] } : entry
  )
}

export function changeEntry(threads: CommentNode[], id: string, change: Partial<CommentNode>) {
  return mapEntries(threads, (entry) => (entry.id === id ? { ...entry, ...change } : entry))
}

function hasVisible(entry: CommentNode): boolean {
  return entry.status === "visible" || entry.replies.some(hasVisible)
}

function prune(entries: CommentNode[]): CommentNode[] {
  return entries.filter(hasVisible).map((entry) => ({ ...entry, replies: prune(entry.replies) }))
}

/**
 * Takes an entry out the way the backend does: with replies under it, it stays as a nameless
 * placeholder so the replies keep their place; without, it disappears, and so does every
 * placeholder above it that is left with nothing to hold.
 */
export function removeEntry(threads: CommentNode[], id: string) {
  return prune(
    changeEntry(threads, id, {
      status: "deleted",
      content: null,
      user_id: null,
      author_display_name: null,
      edited_at: null,
    })
  )
}

export function findEntry(threads: CommentNode[], id: string): CommentNode | undefined {
  for (const entry of threads) {
    if (entry.id === id) return entry
    const below = findEntry(entry.replies, id)
    if (below) return below
  }
  return undefined
}

/** Readable entries in these threads, replies included. */
export function countEntries(threads: CommentNode[]): number {
  return threads.reduce(
    (sum, entry) => sum + (entry.status === "visible" ? 1 : 0) + countEntries(entry.replies),
    0
  )
}

/** Threads from a later page, without the ones already on screen. */
export function mergeThreads(shown: CommentNode[], more: CommentNode[]) {
  const known = new Set(shown.map(({ id }) => id))
  return [...shown, ...more.filter(({ id }) => !known.has(id))]
}

/** Up to two letters to stand in for a face. */
export function initials(name: string | null) {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "K"
  const letters = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]]
  return letters.map((word) => Array.from(word)[0].toLocaleUpperCase("vi")).join("")
}

const DAY = 86_400_000

export function fullDate(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? ""
    : `${date.getDate()} tháng ${date.getMonth() + 1}, ${date.getFullYear()}`
}

/** "5 phút trước", "hôm qua", and a plain date once it is more than a week old. */
export function timeAgo(iso: string, now = Date.now()) {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ""
  const passed = Math.max(0, now - then)
  if (passed < 60_000) return "vừa xong"
  if (passed < 3_600_000) return `${Math.floor(passed / 60_000)} phút trước`
  if (passed < DAY) return `${Math.floor(passed / 3_600_000)} giờ trước`
  if (passed < 2 * DAY) return "hôm qua"
  if (passed < 7 * DAY) return `${Math.floor(passed / DAY)} ngày trước`
  return fullDate(iso)
}

export function excerpt(text: string | null, length = 150) {
  const flat = (text ?? "").replace(/\s+/g, " ").trim()
  if (flat.length <= length) return flat
  const cut = flat.slice(0, length)
  // Break at the last space when one is near the end; a single very long word is simply cut.
  const space = cut.lastIndexOf(" ")
  return `${cut.slice(0, space > 0 && space >= length - 24 ? space : length).trimEnd()}…`
}

export function isSignedOut(error: unknown) {
  return error instanceof ApiClientError && error.status === 401
}

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized: "Phiên đăng nhập đã hết. Đăng nhập lại để tiếp tục.",
  validation_error: `Nội dung chưa hợp lệ. Hãy viết từ 1 đến ${COMMENT_MAX_LENGTH.toLocaleString("vi-VN")} ký tự.`,
  max_reply_depth_exceeded: "Chuỗi trả lời này đã đủ dài. Hãy mở một chủ đề mới.",
  parent_comment_not_found:
    "Bình luận bạn đang trả lời không còn nữa. Phần bạn viết vẫn được giữ lại.",
  comment_hidden: "Bình luận này đã bị ban quản lý ẩn nên không sửa hay xóa được.",
  forbidden: "Bạn chỉ sửa hoặc xóa được bình luận của chính mình.",
  not_found: "Nội dung này không còn nữa.",
}

/** What to tell the visitor when a rating or a comment could not be saved. */
export function communityErrorMessage(error: unknown) {
  if (error instanceof ApiClientError && Object.hasOwn(ERROR_MESSAGES, error.code))
    return ERROR_MESSAGES[error.code]
  return "Chưa lưu được. Kiểm tra kết nối rồi thử lại."
}

export type CommunityMuseum = {
  id: string
  slug: string
  rating: { average_rating: number | null; rating_count: number }
}

let museumsRequest: Promise<CommunityMuseum[]> | null = null

/** The six museums as the backend knows them, under the addresses this site uses. Asked once, shared by every caller. */
export function requestCommunityMuseums() {
  museumsRequest ??= community
    .museums()
    .then(({ data }) =>
      data.map((museum: RatedMuseum) => ({
        id: museum.id,
        slug: shopMuseumSlug(museum.slug),
        rating: museum.rating_summary ?? { average_rating: null, rating_count: 0 },
      }))
    )
    .catch((error) => {
      museumsRequest = null
      throw error
    })
  return museumsRequest
}

export function resetCommunityMuseums() {
  museumsRequest = null
}
