"use client"

import { COMMENT_MAX_LENGTH } from "@/lib/guestbook"
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react"

const LABELS = {
  entry: {
    field: "Viết vào sổ lưu bút",
    send: "Ghi vào sổ",
    sending: "Đang ghi…",
    placeholder: "Bạn thấy gì ở bảo tàng này?",
  },
  reply: {
    field: "Viết trả lời",
    send: "Gửi trả lời",
    sending: "Đang gửi…",
    placeholder: "Trả lời của bạn",
  },
  edit: { field: "Sửa bình luận", send: "Lưu thay đổi", sending: "Đang lưu…", placeholder: "" },
} as const

/** Sentence openers for a visitor facing an empty page. */
const STARTERS = [
  "Thứ khiến mình đứng lại lâu nhất là ",
  "Nếu chỉ có một giờ ở đây, mình sẽ ",
  "Mình muốn hỏi những ai đã tới rồi: ",
]

function readDraft(key: string | undefined) {
  if (!key) return ""
  try {
    return sessionStorage.getItem(key) ?? ""
  } catch {
    return ""
  }
}

function keepDraft(key: string | undefined, text: string) {
  if (!key) return
  try {
    if (text) sessionStorage.setItem(key, text)
    else sessionStorage.removeItem(key)
  } catch {
    // Without storage the draft simply lives as long as the page does.
  }
}

/**
 * A ruled page to write on. `onSend` answers with a message when the text could not be saved;
 * the text then stays where it is, so nothing typed is lost.
 */
export function Composer({
  kind,
  initial = "",
  signature,
  draftKey,
  starters = false,
  autoFocus = false,
  onSend,
  onCancel,
}: {
  kind: keyof typeof LABELS
  initial?: string
  signature?: string
  draftKey?: string
  starters?: boolean
  autoFocus?: boolean
  onSend: (content: string) => Promise<string | null>
  onCancel?: () => void
}) {
  const labels = LABELS[kind]
  const [text, setText] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const field = useRef<HTMLTextAreaElement>(null)
  const left = COMMENT_MAX_LENGTH - text.length
  const ready =
    text.trim().length > 0 &&
    left >= 0 &&
    !busy &&
    (kind !== "edit" || text.trim() !== initial.trim())

  function fit() {
    const area = field.current
    if (!area) return
    area.style.height = "auto"
    area.style.height = `${area.scrollHeight}px`
  }

  // A draft left before signing in, or before a reload, comes back.
  useEffect(() => {
    const draft = readDraft(draftKey)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (draft) setText(draft)
  }, [draftKey])

  useEffect(() => {
    fit()
  }, [text])

  useEffect(() => {
    if (!autoFocus) return
    const area = field.current
    area?.focus()
    area?.setSelectionRange(area.value.length, area.value.length)
  }, [autoFocus])

  function write(next: string) {
    setText(next)
    setError("")
    keepDraft(draftKey, next)
  }

  async function send(event?: FormEvent) {
    event?.preventDefault()
    if (!ready) return
    setBusy(true)
    const problem = await onSend(text.trim())
    setBusy(false)
    if (problem) {
      setError(problem)
      return
    }
    if (kind !== "edit") write("")
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) void send()
    if (event.key === "Escape" && onCancel && !text.trim()) onCancel()
  }

  return (
    <form className="sota-pen" data-kind={kind} onSubmit={send}>
      {starters && !text && (
        <p className="sota-pen__starters">
          <span>Chưa biết mở lời thế nào?</span>
          {STARTERS.map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={() => {
                write(starter)
                field.current?.focus()
              }}
            >
              {`${starter.trim()}…`}
            </button>
          ))}
        </p>
      )}
      <textarea
        ref={field}
        rows={kind === "entry" ? 3 : 2}
        value={text}
        aria-label={labels.field}
        aria-invalid={left < 0 || Boolean(error)}
        placeholder={labels.placeholder}
        onChange={(event) => write(event.target.value)}
        onKeyDown={onKeyDown}
      />
      {error && (
        <p className="sota-pen__error" role="alert">
          {error}
        </p>
      )}
      <div className="sota-pen__foot">
        <p className="sota-pen__sign">
          {left <= 200 ? (
            <span data-over={left < 0}>
              {left >= 0 ? `Còn ${left} ký tự` : `Dài quá ${-left} ký tự`}
            </span>
          ) : (
            signature && <span>{signature}</span>
          )}
        </p>
        <div className="sota-pen__actions">
          {onCancel && (
            <button type="button" className="sota-pen__cancel" onClick={onCancel} disabled={busy}>
              Thôi
            </button>
          )}
          <button type="submit" className="sota-pen__send" disabled={!ready}>
            {busy ? labels.sending : labels.send}
          </button>
        </div>
      </div>
    </form>
  )
}
