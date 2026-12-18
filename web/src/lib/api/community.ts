import { request } from "./client"
import type { ApiResponse, Museum, PaginatedResponse } from "./types"

/** How many visitors gave each number of stars. */
export type RatingBreakdown = Record<"1" | "2" | "3" | "4" | "5", number>

export interface RatingSummary {
  /** Rounded to two decimals by the backend; null while nobody has rated. */
  average_rating: number | null
  rating_count: number
}

export interface FullRatingSummary extends RatingSummary {
  rating_breakdown: RatingBreakdown
}

export interface OwnRating {
  id: string
  museum_id: string
  rating: number
  museum_name: string
  museum_slug: string
  updated_at: string
}

export type CommentStatus = "visible" | "hidden" | "deleted"

/** One entry of a thread as everyone sees it. A hidden or deleted entry that still has replies comes back without its author or text. */
export interface CommentNode {
  id: string
  museum_id: string
  parent_id: string | null
  root_id: string | null
  depth: number
  status: CommentStatus
  user_id: string | null
  author_display_name: string | null
  content: string | null
  edited_at: string | null
  created_at: string
  updated_at: string
  replies: CommentNode[]
}

/** An entry as its author gets it back after writing or editing. */
export interface OwnComment
  extends Omit<CommentNode, "replies" | "user_id" | "content" | "status"> {
  user_id: string
  content: string
  status: "visible" | "hidden"
}

export interface OwnCommentInMuseum extends OwnComment {
  museum_name: string
  museum_slug: string
}

export type CommentSort = "newest" | "oldest"
export type RatedMuseum = Museum & { rating_summary?: RatingSummary }

function query(values: Record<string, string | number | undefined>) {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(values))
    if (value !== undefined) params.set(name, String(value))
  return params.size ? `?${params}` : ""
}

/** Ratings and threaded comments of a museum. */
export const community = {
  museums: () => request<PaginatedResponse<RatedMuseum>>("/museums?limit=20"),

  ratingSummary: (museumId: string) =>
    request<ApiResponse<FullRatingSummary>>(`/museums/${museumId}/rating-summary`),
  /** The same call rates for the first time and changes an earlier rating. */
  rate: (museumId: string, rating: number) =>
    request<ApiResponse<{ rating: number }>>(
      `/museums/${museumId}/rating`,
      { method: "PUT", body: JSON.stringify({ rating }) },
      true
    ),
  unrate: (museumId: string) =>
    request<unknown>(`/museums/${museumId}/rating`, { method: "DELETE" }, true),
  myRatings: (options: { museumId?: string; limit?: number } = {}) =>
    request<PaginatedResponse<OwnRating>>(
      `/me/ratings${query({ museum_id: options.museumId, limit: options.limit })}`,
      {},
      true
    ),

  comments: (
    museumId: string,
    options: { limit?: number; offset?: number; sort?: CommentSort } = {}
  ) => request<PaginatedResponse<CommentNode>>(`/museums/${museumId}/comments${query(options)}`),
  write: (museumId: string, content: string, parentId?: string | null) =>
    request<ApiResponse<OwnComment>>(
      `/museums/${museumId}/comments`,
      {
        method: "POST",
        body: JSON.stringify(parentId ? { content, parent_id: parentId } : { content }),
      },
      true
    ),
  edit: (commentId: string, content: string) =>
    request<ApiResponse<OwnComment>>(
      `/comments/${commentId}`,
      { method: "PATCH", body: JSON.stringify({ content }) },
      true
    ),
  remove: (commentId: string) =>
    request<unknown>(`/comments/${commentId}`, { method: "DELETE" }, true),
  myComments: (options: { limit?: number; offset?: number } = {}) =>
    request<PaginatedResponse<OwnCommentInMuseum>>(`/me/comments${query(options)}`, {}, true),
}
