"use client"

import { StarRow } from "@/components/community/rating-stars"
import { type OwnCommentInMuseum, type OwnRating, community } from "@/lib/api/community"
import { RATING_WORDS, excerpt, fullDate, timeAgo } from "@/lib/guestbook"
import { shopMuseumName, shopMuseumSlug } from "@/lib/shop-discovery"
import Link from "next/link"
import { useEffect, useState } from "react"
import "./account.css"

type Activity = {
  status: "loading" | "failed" | "ready"
  ratings: OwnRating[]
  comments: OwnCommentInMuseum[]
  written: number
}

function bookOf(museumSlug: string) {
  return `/bao-tang/${shopMuseumSlug(museumSlug)}#so-luu-but`
}

function nameOf({ museum_slug, museum_name }: { museum_slug: string; museum_name: string }) {
  return shopMuseumName(museum_slug) ?? museum_name
}

/** What the member has left in the visitor books: the museums they rated and the lines they wrote. */
export function AccountCommunity() {
  const [activity, setActivity] = useState<Activity>({
    status: "loading",
    ratings: [],
    comments: [],
    written: 0,
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    async function collect() {
      try {
        const [ratings, comments] = await Promise.all([
          community.myRatings({ limit: 20 }),
          community.myComments({ limit: 20 }),
        ])
        if (active)
          setActivity({
            status: "ready",
            ratings: ratings.data,
            comments: comments.data,
            written: comments.pagination.total,
          })
      } catch {
        if (active) setActivity((known) => ({ ...known, status: "failed" }))
      }
    }

    void collect()
    return () => {
      active = false
    }
  }, [attempt])

  if (activity.status === "loading") {
    return (
      <div aria-busy="true" aria-label="Đang lấy bài viết của bạn">
        <span className="sota-skeleton-bar h-5 w-1/3" />
        <span className="sota-skeleton-bar mt-4 h-4 w-11/12" />
        <span className="sota-skeleton-bar mt-2 h-4 w-2/3" />
      </div>
    )
  }

  if (activity.status === "failed") {
    return (
      <div className="sota-mine__quiet">
        <p role="alert">Chưa lấy được bài viết của bạn vì chưa kết nối được máy chủ.</p>
        <button
          type="button"
          className="gallery-action gallery-action-muted"
          onClick={() => {
            setActivity((known) => ({ ...known, status: "loading" }))
            setAttempt((count) => count + 1)
          }}
        >
          Thử lại
        </button>
      </div>
    )
  }

  if (activity.ratings.length === 0 && activity.comments.length === 0) {
    return (
      <div className="sota-mine__quiet">
        <p>Bạn chưa chấm sao hay viết gì vào sổ lưu bút.</p>
        <Link href="/cong-dong" className="gallery-action">
          Mở trang Cộng đồng
        </Link>
      </div>
    )
  }

  return (
    <div className="sota-mine">
      {activity.ratings.length > 0 && (
        <section aria-labelledby="mine-ratings-title">
          <h3 id="mine-ratings-title">Bảo tàng bạn đã chấm</h3>
          <ul className="sota-mine__ratings">
            {activity.ratings.map((rating) => (
              <li key={rating.id}>
                <Link href={bookOf(rating.museum_slug)}>{nameOf(rating)}</Link>
                <StarRow value={rating.rating} label={`${rating.rating} trên 5 sao`} />
                <span>{RATING_WORDS[rating.rating] ?? ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {activity.comments.length > 0 && (
        <section aria-labelledby="mine-comments-title">
          <h3 id="mine-comments-title">Bạn đã viết</h3>
          <ul className="sota-mine__comments">
            {activity.comments.map((comment) => (
              <li key={comment.id} data-hidden={comment.status === "hidden"}>
                <p className="sota-mine__where">
                  <Link href={bookOf(comment.museum_slug)}>{nameOf(comment)}</Link>
                  <span>
                    {comment.depth > 0 ? "trả lời, " : "chủ đề, "}
                    <time dateTime={comment.created_at} title={fullDate(comment.created_at)}>
                      {timeAgo(comment.created_at)}
                    </time>
                  </span>
                </p>
                <p className="sota-mine__text">{excerpt(comment.content, 220)}</p>
                {comment.status === "hidden" && (
                  <p className="sota-mine__hidden">
                    Ban quản lý bảo tàng đã ẩn bài này. Người khác không còn thấy nó.
                  </p>
                )}
              </li>
            ))}
          </ul>
          {activity.written > activity.comments.length && (
            <p className="sota-mine__more">{`Đang hiện ${activity.comments.length} bài mới nhất trong ${activity.written} bài của bạn.`}</p>
          )}
        </section>
      )}
    </div>
  )
}
