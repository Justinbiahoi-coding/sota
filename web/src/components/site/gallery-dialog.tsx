"use client"

import { X } from "lucide-react"
import { type ReactNode, type RefObject, useRef } from "react"

export function GalleryDialog({
  dialogRef,
  title,
  children,
  onClose,
  drawer = false,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  title: string
  children: ReactNode
  onClose?: () => void
  drawer?: boolean
}) {
  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      className={drawer ? "sota-dialog sota-dialog-drawer gallery-drawer" : "sota-dialog"}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close()
      }}
    >
      <div className="sota-dialog-panel">
        <div className="sota-dialog-head">
          <h2>{title}</h2>
          <button
            type="button"
            className="gallery-icon-button"
            aria-label="Đóng"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function ConfirmDialog({
  dialogRef,
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  title: string
  children: ReactNode
  confirmLabel: string
  onConfirm: () => void
  onClose?: () => void
}) {
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <GalleryDialog dialogRef={dialogRef} title={title} onClose={onClose}>
      <p className="mt-4 text-[#525252]">{children}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          className="gallery-action gallery-action-muted"
          ref={cancel}
          // biome-ignore lint/a11y/noAutofocus: keep initial dialog focus on the safe Cancel action
          autoFocus
          onClick={() => dialogRef.current?.close()}
        >
          Hủy
        </button>
        <button
          type="button"
          className="gallery-action"
          onClick={() => {
            onConfirm()
            dialogRef.current?.close()
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </GalleryDialog>
  )
}
