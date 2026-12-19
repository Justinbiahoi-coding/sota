"use client"

import { ApiClientError } from "@/lib/api/client"
import { type CommentNode, type CommentSort, community } from "@/lib/api/community"
import {
  type ThreadFilter,
  filterThreads,
  loadBookmarkedIds,
  loadHelpfulIds,
  toggleBookmark,
  toggleHelpful,
} from "@/lib/community-social"
import {
  ANONYMOUS,
  EMPTY_SUMMARY,
  STARS,
  THREADS_PER_PAGE,
  addReply,
  asNode,
  averageText,
  changeEntry,
  communityErrorMessage,
  initials,
  isSignedOut,
  mergeThreads,
  ratingShare,
  removeEntry,
  requestCommunityMuseums,
  withOwnRating,
} from "@/lib/guestbook"
import { museumGuides } from "@/lib/museum-guides"
import { type MuseumVisit, museumPhotographs, museumVisits } from "@/lib/museum-visit"
import { ArrowRight, MessageSquarePlus, RefreshCw, Search, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { Composer, type ComposerInsert } from "./composer"
import { Entry, type EntryAction, type EntryDesk } from "./entry"
import { RatingInput, StarRow } from "./rating-stars"
import { useViewer } from "./use-viewer"
import "./guestbook.css"

const SORTS: { value: CommentSort; label: string }[] = [
  { value: "newest", label: "Mới nhất" },
  { value: "oldest", label: "Cũ nhất" },
]

function isMuseumSlug(value: string): value is MuseumVisit["slug"] {
  return museumVisits.some(({ slug }) => slug === value)
}

/**
 * A museum's visitor book & community space: ratings, highlight cards, search/filter feed,
 * and threaded conversations tied directly to the museum's real collection.
 */
export function Guestbook({
  museumSlug,
  museumName,
  title = "Sổ lưu bút",
  returnTo,
  showMuseumLinks = false,
  onChange,
}: {
  museumSlug: string
  museumName: string
  title?: string
  /** Where signing in should bring the visitor back to. Defaults to this page's book. */
  returnTo?: string
  /** Show quick links back to the museum detail and booking pages (used on /cong-dong). */
  showMuseumLinks?: boolean
  /** Told after a rating or a new thread, for a page that shows the same figures elsewhere. */
  onChange?: () => void
}) {
  const viewer = useViewer()
  const pathname = usePathname()
  const [book, setBook] = useState<{ status: "loading" | "closed" | "open"; museumId: string }>({
    status: "loading",
    museumId: "",
  })
  const [attempt, setAttempt] = useState(0)
  const [summary, setSummary] = useState(EMPTY_SUMMARY)
  const [mine, setMine] = useState<number | null>(null)
  const [rating, setRating] = useState<{ busy: boolean; error: string }>({ busy: false, error: "" })
  const [threads, setThreads] = useState<CommentNode[]>([])
  const [total, setTotal] = useState(0)
  const [sort, setSort] = useState<CommentSort>("newest")
  const [searchQuery, setSearchQuery] = useState("")
  const [topicFilter, setTopicFilter] = useState<ThreadFilter>("all")
  const [helpfulIds, setHelpfulIds] = useState<Set<string>>(() => new Set())
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set())
  const [insertRequest, setInsertRequest] = useState<ComposerInsert>(null)
  const [paging, setPaging] = useState<"idle" | "busy" | "failed">("idle")
  const [action, setAction] = useState<EntryAction>(null)
  const [unfolded, setUnfolded] = useState<ReadonlySet<string>>(new Set())
  const [fresh, setFresh] = useState("")
  const [busy, setBusy] = useState("")
  const [notice, setNotice] = useState("")
  const [nudged, setNudged] = useState(0)
  const door = useRef<HTMLDivElement>(null)

  const slug: MuseumVisit["slug"] = isMuseumSlug(museumSlug) ? museumSlug : "lich-su-tu-nhien"
  const museumMeta = museumVisits.find((item) => item.slug === slug) ?? museumVisits[0]
  const photo = museumPhotographs[slug]
  const highlights = museumGuides[slug]?.highlights ?? []

  const member = viewer.status === "member"
  const myRating = member ? mine : null
  const { museumId } = book
  const signInHref = `/dang-nhap?next=${encodeURIComponent(returnTo ?? `${pathname}#so-luu-but`)}`
  const signature = member ? `Ký tên: ${viewer.name?.trim() || ANONYMOUS}` : ""
  const authorInitials = member ? initials(viewer.name) : undefined

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHelpfulIds(loadHelpfulIds())
    setSavedIds(loadBookmarkedIds())
  }, [])

  useEffect(() => {
    let active = true

    async function open() {
      try {
        const museum = (await requestCommunityMuseums()).find((item) => item.slug === museumSlug)
        if (!museum) throw new Error("This museum has no book yet")
        const [score, page] = await Promise.all([
          community.ratingSummary(museum.id),
          community.comments(museum.id, { limit: THREADS_PER_PAGE, sort: "newest" }),
        ])
        if (!active) return
        setSummary(score.data)
        setThreads(page.data)
        setTotal(page.pagination.total)
        setBook({ status: "open", museumId: museum.id })
      } catch {
        if (active) setBook({ status: "closed", museumId: "" })
      }
    }

    void open()
    return () => {
      active = false
    }
  }, [museumSlug, attempt])

  useEffect(() => {
    if (!museumId || !member) return
    let active = true
    community
      .myRatings({ museumId, limit: 1 })
      .then(({ data }) => {
        if (active) setMine(data[0]?.rating ?? null)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [museumId, member])

  useEffect(() => {
    if (!fresh) return
    document
      .getElementById(`binh-luan-${fresh}`)
      ?.scrollIntoView?.({ block: "nearest", behavior: "smooth" })
    const timer = setTimeout(() => setFresh(""), 2600)
    return () => clearTimeout(timer)
  }, [fresh])

  const visibleThreads = useMemo(
    () => filterThreads(threads, searchQuery, topicFilter, savedIds),
    [threads, searchQuery, topicFilter, savedIds]
  )
  const savedInMuseum = useMemo(
    () => threads.filter((thread) => savedIds.has(thread.id)).length,
    [threads, savedIds]
  )
  const filtering = searchQuery.trim().length > 0 || topicFilter !== "all"

  function nudge() {
    setNudged((count) => count + 1)
    setNotice("Đăng nhập để chấm sao và viết vào sổ.")
    door.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" })
  }

  function mentionHighlight(name: string) {
    if (!member) {
      nudge()
      return
    }
    setInsertRequest((current) => ({
      text: `Nhắc đến ${name}: `,
      seq: (current?.seq ?? 0) + 1,
    }))
  }

  async function reload(order = sort) {
    const page = await community.comments(museumId, {
      limit: Math.min(Math.max(threads.length, THREADS_PER_PAGE), 50),
      sort: order,
    })
    setThreads(page.data)
    setTotal(page.pagination.total)
  }

  async function rate(stars: number | null) {
    if (!member) return nudge()
    const before = mine
    setMine(stars)
    setSummary((shown) => withOwnRating(shown, before, stars))
    setRating({ busy: true, error: "" })
    try {
      if (stars) await community.rate(museumId, stars)
      else await community.unrate(museumId)
      const { data } = await community.ratingSummary(museumId)
      setSummary(data)
      setRating({ busy: false, error: "" })
      setNotice(stars ? `Đã ghi ${stars} sao của bạn.` : "Đã bỏ đánh giá của bạn.")
      onChange?.()
    } catch (error) {
      setMine(before)
      setSummary((shown) => withOwnRating(shown, stars, before))
      setRating({ busy: false, error: communityErrorMessage(error) })
      if (isSignedOut(error)) nudge()
    }
  }

  async function write(content: string, parentId?: string) {
    try {
      const { data } = await community.write(museumId, content, parentId)
      const entry = asNode(data)
      if (parentId) {
        setThreads((shown) => addReply(shown, entry))
        setUnfolded((open) => new Set(open).add(parentId))
      } else {
        setThreads((shown) => (sort === "newest" ? [entry, ...shown] : [...shown, entry]))
        setTotal((count) => count + 1)
        onChange?.()
      }
      setAction(null)
      setFresh(entry.id)
      setNotice(parentId ? "Đã gửi trả lời." : "Đã ghi vào sổ.")
      return null
    } catch (error) {
      if (error instanceof ApiClientError && error.code === "parent_comment_not_found")
        void reload().catch(() => {})
      return communityErrorMessage(error)
    }
  }

  async function edit(id: string, content: string) {
    try {
      const { data } = await community.edit(id, content)
      setThreads((shown) =>
        changeEntry(shown, id, { content: data.content, edited_at: data.edited_at })
      )
      setAction(null)
      setNotice("Đã lưu thay đổi.")
      return null
    } catch (error) {
      if (
        error instanceof ApiClientError &&
        (error.code === "comment_hidden" || error.code === "not_found")
      )
        void reload().catch(() => {})
      return communityErrorMessage(error)
    }
  }

  async function remove(id: string) {
    setBusy(id)
    try {
      await community.remove(id)
    } catch (error) {
      if (!(error instanceof ApiClientError && error.code === "not_found")) {
        setBusy("")
        setAction(null)
        setNotice(communityErrorMessage(error))
        if (error instanceof ApiClientError && error.code === "comment_hidden")
          void reload().catch(() => {})
        return
      }
    }
    const left = removeEntry(threads, id)
    setTotal((count) => Math.max(0, count - (threads.length - left.length)))
    setThreads(left)
    setBusy("")
    setAction(null)
    setNotice("Đã xóa bình luận.")
    if (left.length !== threads.length) onChange?.()
  }

  async function turnPage() {
    setPaging("busy")
    try {
      const page = await community.comments(museumId, {
        limit: THREADS_PER_PAGE,
        offset: threads.length,
        sort,
      })
      setThreads((shown) => mergeThreads(shown, page.data))
      setTotal(page.pagination.total)
      setPaging("idle")
    } catch {
      setPaging("failed")
    }
  }

  async function reorder(order: CommentSort) {
    if (order === sort) return
    setSort(order)
    setPaging("busy")
    try {
      await reload(order)
      setPaging("idle")
    } catch {
      setPaging("failed")
    }
  }

  function handleToggleHelpful(id: string) {
    const next = toggleHelpful(id)
    setHelpfulIds(new Set(next))
    setNotice(next.has(id) ? "Đã đánh dấu hữu ích." : "Đã bỏ đánh dấu hữu ích.")
  }

  function handleToggleSave(id: string) {
    const next = toggleBookmark(id)
    setSavedIds(new Set(next))
    setNotice(next.has(id) ? "Đã lưu bài viết." : "Đã bỏ lưu bài viết.")
  }

  const desk: EntryDesk = {
    museumSlug: slug,
    viewer,
    action,
    unfolded,
    helpfulIds,
    savedIds,
    fresh,
    busy,
    signInHref,
    signature,
    start: setAction,
    unfold: (id) => setUnfolded((open) => new Set(open).add(id)),
    toggleHelpful: handleToggleHelpful,
    toggleSave: handleToggleSave,
    notify: setNotice,
    reply: (parentId, content) => write(content, parentId),
    edit,
    remove: (id) => void remove(id),
  }
  const waiting = total - threads.length
  const titleId = `guestbook-title-${museumSlug}`

  return (
    <section
      className="sota-book"
      id="so-luu-but"
      aria-labelledby={titleId}
      data-status={book.status}
    >
      <div className="gallery-wrap">
        <div className="sota-book__banner">
          <div className="sota-book__banner-photo">
            <Image src={photo.src} alt={photo.alt} fill sizes="128px" />
          </div>
          <div className="sota-book__banner-copy">
            <div className="sota-section-heading sota-book__heading">
              <h2 id={titleId}>{title}</h2>
              {book.status === "open" && total > 0 && (
                <p className="sota-book__count">{`${total.toLocaleString("vi-VN")} chủ đề`}</p>
              )}
            </div>
            <p className="sota-book__lead">{`Bạn đã tới ${museumName}? Chấm sao, kể lại điều bạn thấy và trả lời những người đi trước.`}</p>
            {showMuseumLinks && (
              <div className="sota-book__quicklinks">
                <Link href={museumMeta.detail} className="sota-book__quicklink">
                  Xem bảo tàng <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link href={`/dat-ve?museum=${slug}`} className="sota-book__quicklink">
                  {"timedEntry" in museumMeta && museumMeta.timedEntry
                    ? "Đặt vé theo giờ"
                    : "Lên lịch tham quan"}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {book.status === "closed" ? (
          <div className="sota-book__offline">
            <div className="sota-book__closed">
              <div>
                <p className="sota-book__closed-title">
                  Sổ lưu bút đang tạm đóng vì chưa kết nối được máy chủ.
                </p>
                <p className="sota-book__closed-note">
                  Khởi động backend đánh giá & bình luận ở cổng 3000 rồi bấm mở lại để đọc và ghi
                  vào sổ. Trong lúc chờ, bạn vẫn có thể xem các hiện vật nổi bật bên dưới.
                </p>
              </div>
              <button
                type="button"
                className="gallery-action gallery-action-muted"
                onClick={() => {
                  setBook({ status: "loading", museumId: "" })
                  setAttempt((count) => count + 1)
                }}
              >
                <RefreshCw size={15} aria-hidden="true" /> Mở lại
              </button>
            </div>

            {highlights.length > 0 && (
              <div className="sota-book__offline-gallery">
                <h3>Điểm nhấn tại {museumName}</h3>
                <ul>
                  {highlights.map((item) => (
                    <li key={item.name}>
                      <Link href={`${museumMeta.detail}#cam-nang`}>
                        <span className="sota-book__offline-thumb">
                          <Image
                            src={item.image}
                            alt={item.alt}
                            fill
                            sizes="(min-width: 768px) 30vw, 90vw"
                          />
                        </span>
                        <span className="sota-book__offline-meta">
                          <strong>{item.name}</strong>
                          <span>{item.place}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="sota-book__layout">
            <div className="sota-book__talk">
              {book.status === "loading" || viewer.status === "checking" ? (
                <div
                  className="sota-pen sota-pen--waiting sota-loading-surface"
                  aria-hidden="true"
                />
              ) : member ? (
                <>
                  <Composer
                    kind="entry"
                    starters
                    signature={signature}
                    authorInitials={authorInitials}
                    museumTag={museumMeta.name}
                    highlights={highlights}
                    draftKey={`sota-guestbook-draft:${museumSlug}`}
                    externalInsert={insertRequest}
                    onSend={(content) => write(content)}
                  />
                  {!viewer.name?.trim() && (
                    <p className="sota-book__hint">
                      Bạn chưa đặt tên hiển thị nên bài viết sẽ ký là “{ANONYMOUS}”.{" "}
                      <Link href="/tai-khoan">Đặt tên trong trang tài khoản</Link>
                    </p>
                  )}
                </>
              ) : (
                <div className="sota-book__door" ref={door} key={nudged} data-nudged={nudged > 0}>
                  <div className="sota-book__door-copy">
                    <p>Đăng nhập để chấm sao, viết vào sổ và trả lời mọi người.</p>
                    <span>
                      Chia sẻ kinh nghiệm tham quan {museumMeta.name} và kết nối với những người
                      cùng sở thích.
                    </span>
                  </div>
                  <div className="sota-book__door-actions">
                    <Link href={signInHref} className="gallery-action">
                      Đăng nhập
                    </Link>
                    <Link href={signInHref.replace("/dang-nhap", "/dang-ky")} className="sota-link">
                      Tạo tài khoản
                    </Link>
                  </div>
                </div>
              )}

              {book.status === "loading" ? (
                <ul className="sota-book__threads" aria-busy="true" aria-label="Đang mở sổ lưu bút">
                  {["first", "second", "third"].map((place) => (
                    <li key={place} className="sota-entry sota-entry--card" aria-hidden="true">
                      <div className="sota-entry__waiting">
                        <span className="sota-entry__mark sota-loading-surface" />
                        <span>
                          <span className="sota-skeleton-bar h-4 w-1/3" />
                          <span className="sota-skeleton-bar mt-3 h-4 w-11/12" />
                          <span className="sota-skeleton-bar mt-2 h-4 w-2/3" />
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : threads.length === 0 ? (
                <div className="sota-book__empty-card">
                  <div className="sota-book__empty-copy">
                    <p className="sota-book__empty">
                      Trang đầu của sổ còn trống.{" "}
                      {member ? "Dòng đầu tiên là của bạn." : "Đăng nhập để viết dòng đầu tiên."}
                    </p>
                    <span>
                      Chọn một hiện vật ở cột bên phải để bắt đầu câu chuyện hoặc gửi câu hỏi cho
                      cộng đồng.
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="sota-book__toolbar">
                    <div className="sota-book__search">
                      <Search size={15} aria-hidden="true" />
                      <input
                        type="search"
                        value={searchQuery}
                        aria-label="Tìm trong thảo luận"
                        placeholder="Tìm theo nội dung, tác giả, hiện vật…"
                        onChange={(event) => setSearchQuery(event.target.value)}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          aria-label="Xóa từ khóa tìm kiếm"
                          onClick={() => setSearchQuery("")}
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <fieldset className="sota-book__sort" aria-label="Thứ tự chủ đề">
                      {SORTS.map(({ value, label }) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={sort === value}
                          onClick={() => void reorder(value)}
                        >
                          {label}
                        </button>
                      ))}
                    </fieldset>
                  </div>

                  <div className="sota-book__filters" aria-label="Lọc thảo luận">
                    <button
                      type="button"
                      aria-pressed={topicFilter === "all"}
                      onClick={() => setTopicFilter("all")}
                    >
                      Tất cả
                    </button>
                    <button
                      type="button"
                      aria-pressed={topicFilter === "discussed"}
                      onClick={() => setTopicFilter("discussed")}
                    >
                      Có phản hồi
                    </button>
                    <button
                      type="button"
                      aria-pressed={topicFilter === "saved"}
                      onClick={() => setTopicFilter("saved")}
                    >
                      {savedInMuseum > 0 ? `Đã lưu (${savedInMuseum})` : "Đã lưu"}
                    </button>
                    {highlights.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        aria-pressed={topicFilter === item.name}
                        onClick={() =>
                          setTopicFilter((current) => (current === item.name ? "all" : item.name))
                        }
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>

                  {visibleThreads.length === 0 ? (
                    <div className="sota-book__empty-card">
                      <p className="sota-book__empty">
                        Không có bài viết nào khớp bộ lọc hiện tại.
                      </p>
                      {filtering && (
                        <button
                          type="button"
                          className="gallery-action gallery-action-muted"
                          onClick={() => {
                            setSearchQuery("")
                            setTopicFilter("all")
                          }}
                        >
                          Xóa bộ lọc
                        </button>
                      )}
                    </div>
                  ) : (
                    <ol
                      className="sota-book__threads"
                      aria-label="Các chủ đề trong sổ"
                      aria-busy={paging === "busy"}
                    >
                      {visibleThreads.map((thread) => (
                        <Entry key={thread.id} node={thread} desk={desk} />
                      ))}
                    </ol>
                  )}

                  {paging === "failed" && (
                    <p className="sota-book__error" role="alert">
                      Chưa tải được thêm. Thử lại sau giây lát.
                    </p>
                  )}
                  {waiting > 0 && (
                    <button
                      type="button"
                      className="gallery-action gallery-action-muted sota-book__turn"
                      disabled={paging === "busy"}
                      onClick={() => void turnPage()}
                    >
                      {paging === "busy"
                        ? "Đang lật trang…"
                        : `Lật trang sau (còn ${waiting.toLocaleString("vi-VN")} chủ đề)`}
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="sota-book__rail">
              <aside
                className="sota-book__score"
                aria-label="Điểm đánh giá"
                aria-busy={book.status === "loading"}
              >
                <p className="sota-book__average">
                  <strong>{averageText(summary.average_rating)}</strong>
                  <span>{summary.rating_count ? "trên 5" : "chưa ai chấm"}</span>
                </p>
                <StarRow value={summary.average_rating} />
                <p className="sota-book__votes">
                  {summary.rating_count
                    ? `${summary.rating_count.toLocaleString("vi-VN")} lượt chấm`
                    : "Hãy là người chấm đầu tiên."}
                </p>
                <ul className="sota-book__spread" aria-label="Số lượt chấm theo số sao">
                  {[...STARS].reverse().map((stars) => (
                    <li key={stars}>
                      <span>{`${stars} sao`}</span>
                      <span className="sota-book__bar" aria-hidden="true">
                        <span style={{ transform: `scaleX(${ratingShare(summary, stars)})` }} />
                      </span>
                      <span>{summary.rating_breakdown[String(stars) as "1"]}</span>
                    </li>
                  ))}
                </ul>
                {book.status === "open" && (
                  <>
                    <RatingInput
                      name={`rating-${museumSlug}`}
                      value={myRating}
                      busy={rating.busy}
                      onRate={(stars) => void rate(stars)}
                    />
                    {myRating !== null && (
                      <button
                        type="button"
                        className="sota-book__unrate"
                        disabled={rating.busy}
                        onClick={() => void rate(null)}
                      >
                        Bỏ đánh giá của tôi
                      </button>
                    )}
                    {rating.error && (
                      <p className="sota-book__error" role="alert">
                        {rating.error}
                      </p>
                    )}
                  </>
                )}
              </aside>

              {highlights.length > 0 && (
                <section
                  className="sota-book__highlights"
                  aria-label={`Điểm nhấn đáng bàn luận tại ${museumMeta.name}`}
                >
                  <h3>Điểm nhấn đáng bàn luận</h3>
                  <ul>
                    {highlights.map((item) => (
                      <li key={item.name}>
                        <span className="sota-book__hl-thumb">
                          <Image src={item.image} alt={item.alt} fill sizes="64px" />
                        </span>
                        <div className="sota-book__hl-copy">
                          <strong>{item.name}</strong>
                          <span>{item.place}</span>
                          <button type="button" onClick={() => mentionHighlight(item.name)}>
                            <MessageSquarePlus size={13} aria-hidden="true" />
                            Nhắc trong bài
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        )}
        <output className="sr-only" aria-live="polite">
          {notice}
        </output>
      </div>
    </section>
  )
}
