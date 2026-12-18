"use client"

import type { CommentNode } from "@/lib/api/community"
import {
  ANONYMOUS,
  COMMENT_MAX_DEPTH,
  REPLIES_SHOWN,
  countEntries,
  fullDate,
  initials,
  timeAgo,
} from "@/lib/guestbook"
import Link from "next/link"
import { Composer } from "./composer"
import type { Viewer } from "./use-viewer"

export type EntryAction = { id: string; mode: "reply" | "edit" | "delete" } | null

/** Everything an entry can ask of the book it sits in. */
export interface EntryDesk {
  viewer: Viewer
  action: EntryAction
  /** Entries whose replies are all shown. */
  unfolded: ReadonlySet<string>
  /** The entry just written, lit for a moment. */
  fresh: string
  busy: string
  signInHref: string
  signature: string
  start: (action: EntryAction) => void
  unfold: (id: string) => void
  reply: (parentId: string, content: string) => Promise<string | null>
  edit: (id: string, content: string) => Promise<string | null>
  remove: (id: string) => void
}

const GONE = {
  deleted: "Người viết đã xóa bình luận này.",
  hidden: "Ban quản lý bảo tàng đã ẩn bình luận này.",
} as const

/** One entry of the book with the replies under it. */
export function Entry({
  node,
  desk,
  parentName,
}: { node: CommentNode; desk: EntryDesk; parentName?: string }) {
  const { viewer, action } = desk
  const readable = node.status === "visible"
  const name = node.author_display_name?.trim() || ANONYMOUS
  const own = readable && viewer.status === "member" && node.user_id === viewer.id
  const mode = action?.id === node.id ? action.mode : null
  const canReply = readable && node.depth < COMMENT_MAX_DEPTH
  const all = desk.unfolded.has(node.id) || node.replies.length <= REPLIES_SHOWN
  const shown = all ? node.replies : node.replies.slice(0, REPLIES_SHOWN)
  const folded = all ? 0 : countEntries(node.replies.slice(REPLIES_SHOWN))

  return (
    <li
      className="sota-entry"
      id={`binh-luan-${node.id}`}
      data-depth={node.depth}
      data-fresh={desk.fresh === node.id}
    >
      {readable ? (
        <article aria-label={`Bình luận của ${name}`}>
          <span className="sota-entry__mark" aria-hidden="true">
            {initials(node.author_display_name)}
          </span>
          <div className="sota-entry__body">
            <header>
              <strong>{name}</strong>
              {own && <span className="sota-entry__you">Bạn</span>}
              <span className="sota-entry__when">
                {parentName && node.depth > 1 && `trả lời ${parentName}, `}
                <time dateTime={node.created_at} title={fullDate(node.created_at)}>
                  {timeAgo(node.created_at)}
                </time>
                {node.edited_at && ", đã sửa"}
              </span>
            </header>

            {mode === "edit" ? (
              <Composer
                kind="edit"
                initial={node.content ?? ""}
                autoFocus
                onSend={(content) => desk.edit(node.id, content)}
                onCancel={() => desk.start(null)}
              />
            ) : (
              <p className="sota-entry__text">{node.content}</p>
            )}

            {mode === "delete" ? (
              <fieldset
                className="sota-entry__confirm"
                aria-label="Xác nhận xóa bình luận"
                disabled={desk.busy === node.id}
              >
                <span>
                  {node.replies.length
                    ? "Xóa bình luận này? Các trả lời bên dưới vẫn ở lại."
                    : "Xóa bình luận này?"}
                </span>
                <button type="button" data-danger="true" onClick={() => desk.remove(node.id)}>
                  {desk.busy === node.id ? "Đang xóa…" : "Xóa"}
                </button>
                <button type="button" onClick={() => desk.start(null)}>
                  Giữ lại
                </button>
              </fieldset>
            ) : (
              mode !== "edit" && (
                <footer>
                  {canReply &&
                    (viewer.status === "member" ? (
                      <button
                        type="button"
                        aria-expanded={mode === "reply"}
                        onClick={() =>
                          desk.start(mode === "reply" ? null : { id: node.id, mode: "reply" })
                        }
                      >
                        Trả lời
                      </button>
                    ) : (
                      <Link href={desk.signInHref}>Trả lời</Link>
                    ))}
                  {own && (
                    <button type="button" onClick={() => desk.start({ id: node.id, mode: "edit" })}>
                      Sửa
                    </button>
                  )}
                  {own && (
                    <button
                      type="button"
                      onClick={() => desk.start({ id: node.id, mode: "delete" })}
                    >
                      Xóa
                    </button>
                  )}
                </footer>
              )
            )}

            {mode === "reply" && (
              <Composer
                kind="reply"
                autoFocus
                signature={desk.signature}
                onSend={(content) => desk.reply(node.id, content)}
                onCancel={() => desk.start(null)}
              />
            )}
          </div>
        </article>
      ) : (
        <p className="sota-entry__gone">{GONE[node.status === "hidden" ? "hidden" : "deleted"]}</p>
      )}

      {shown.length > 0 && (
        <ol
          className="sota-entry__replies"
          aria-label={readable ? `Trả lời ${name}` : "Các trả lời"}
        >
          {shown.map((reply) => (
            <Entry
              key={reply.id}
              node={reply}
              desk={desk}
              parentName={readable ? name : undefined}
            />
          ))}
        </ol>
      )}
      {folded > 0 && (
        <button type="button" className="sota-entry__more" onClick={() => desk.unfold(node.id)}>
          {`Xem thêm ${folded} trả lời`}
        </button>
      )}
    </li>
  )
}
