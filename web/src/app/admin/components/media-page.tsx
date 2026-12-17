"use client"

import type { MediaEntityType } from "@/lib/api/types"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"
import type { AdminBackendStore, ConnectedMediaAsset, MediaLibraryState } from "../admin-api"
import { ErrorRetryBanner, PaginationBar } from "./admin-badges"

export function MediaPageView({
  museumId,
  store,
  mediaState,
  entityType,
  entityId,
  onEntityTypeChange,
  onClearEntityId,
  onPageChange,
  onRetry,
  onSelectAsset,
}: {
  museumId: string
  store: AdminBackendStore
  mediaState: MediaLibraryState
  entityType: "" | MediaEntityType
  entityId: string
  onEntityTypeChange: (nextType: "" | MediaEntityType) => void
  onClearEntityId: () => void
  onPageChange: (nextOffset: number) => void
  onRetry: () => void
  onSelectAsset: (asset: ConnectedMediaAsset) => void
}) {
  const matchesScope = mediaState.museumId === museumId
  const isLoading = matchesScope && mediaState.loading
  const loadError = matchesScope ? mediaState.error : ""
  const assets = matchesScope ? store.media(museumId) : []
  const total = matchesScope ? mediaState.total : 0

  const filterTabs: Array<{ value: "" | MediaEntityType; label: string }> = [
    { value: "", label: "Tất cả" },
    { value: "artifact", label: "Hiện vật" },
    { value: "souvenir", label: "Lưu niệm" },
  ]

  const entityLabel = entityId
    ? store.resolveTargetName(
        museumId,
        entityId,
        assets.find((asset) => asset.target === entityId)?.entityName
      )
    : ""

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#d6ddd3] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Lọc theo loại đối tượng"
            className="inline-flex rounded border border-[#d6ddd3] bg-[#f7f6ef] p-0.5 text-xs font-semibold"
          >
            {filterTabs.map((tab) => {
              const active = entityType === tab.value
              return (
                <button
                  key={tab.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onEntityTypeChange(tab.value)}
                  className={cn(
                    "cursor-pointer rounded-[3px] px-3 py-1.5 transition-colors",
                    active ? "bg-[#184c40] text-white" : "text-[#53685f] hover:text-[#202d2a]"
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {entityId && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6ddd3] bg-[#edf2eb] px-3 py-1 text-xs font-medium text-[#184c40]">
              <span>Đối tượng: {entityLabel}</span>
              <button
                type="button"
                onClick={onClearEntityId}
                className="cursor-pointer font-bold text-[#184c40] hover:text-[#991b1b]"
                aria-label="Bỏ lọc theo đối tượng"
              >
                ×
              </button>
            </span>
          )}
        </div>

        <p className="text-xs text-[#53685f]">
          Ảnh và video gắn với hiện vật hoặc sản phẩm của bảo tàng.
        </p>
      </div>

      {loadError && <ErrorRetryBanner message={loadError} onRetry={onRetry} retrying={isLoading} />}

      {isLoading && !assets.length && (
        <div
          role="status"
          className="rounded-[6px] border border-[#d6ddd3] bg-white p-6 text-sm text-[#53685f]"
        >
          Đang tải thư viện media…
        </div>
      )}

      {assets.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assets.map((a) => {
            const targetName = store.resolveTargetName(museumId, a.target, a.entityName)
            const typeBadge = a.entityType === "artifact" ? "Hiện vật" : "Lưu niệm"

            return (
              <article
                key={a.id}
                className="flex flex-col overflow-hidden rounded-[6px] border border-[#d6ddd3] bg-white"
              >
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-[#e5ebe3] bg-[#edf2eb]">
                  {a.mime.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={a.url}
                      alt={targetName || a.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <video
                      src={a.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain"
                    />
                  )}
                  <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#184c40] border border-[#d6ddd3]">
                    {a.mime.startsWith("image/") ? "Ảnh" : "Video"}
                  </span>
                  {a.primary && (
                    <span className="absolute right-2 top-2 rounded bg-[#184c40] px-2 py-0.5 text-[10px] font-semibold text-white">
                      Tệp chính
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                  <div className="min-w-0 space-y-1">
                    <h3 className="truncate text-sm font-bold text-[#202d2a]" title={a.name}>
                      {a.name}
                    </h3>
                    <p className="truncate text-xs font-medium text-[#184c40]" title={targetName}>
                      {targetName}
                    </p>
                    <p className="text-[11px] text-[#53685f]">
                      {typeBadge} · Thứ tự {a.sequence}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectAsset(a)}
                    className="w-full cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
                  >
                    Xem tệp
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {!isLoading && !assets.length && !loadError && (
        <p className="rounded border border-dashed border-[#92a598] p-6 text-center text-sm text-[#53685f]">
          Thư viện đang trống. Chọn Thêm tệp để tải ảnh hoặc video lên bảo tàng.
        </p>
      )}

      {total > 0 && (
        <PaginationBar
          total={total}
          limit={mediaState.limit}
          offset={mediaState.offset}
          onPageChange={onPageChange}
          disabled={isLoading}
          noun="tệp media"
        />
      )}
    </div>
  )
}

export function UploadMediaModal({
  museumId,
  initialEntityId = "",
  store,
  onClose,
  onUploaded,
}: {
  museumId: string
  initialEntityId?: string
  store: AdminBackendStore
  onClose: () => void
  onUploaded: () => void
}) {
  const [target, setTarget] = useState(initialEntityId)
  const [submitting, setSubmitting] = useState(false)
  const [modalError, setModalError] = useState("")

  useEffect(() => {
    void store.ensureUploadTargets(museumId).catch(() => {})
  }, [museumId, store])

  const loadingTargets =
    (store.artifactsState.museumId === museumId && store.artifactsState.loading) ||
    (store.productsState.museumId === museumId && store.productsState.loading)
  const options = store.list(museumId, "artifact").concat(store.list(museumId, "product"))
  const effectiveTarget = target || options[0]?.id || ""

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-media-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#162b25]/50 p-4"
    >
      <div className="max-h-full w-full max-w-[520px] overflow-y-auto overscroll-contain rounded-[8px] border border-[#d6ddd3] bg-white p-4 sm:p-7">
        <h2
          id="upload-media-title"
          className="mb-2 font-heading text-[1.85rem] font-normal leading-tight"
        >
          Thêm tệp
        </h2>

        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (submitting) return
            const fd = new FormData(e.currentTarget)
            const chosenTarget = String(fd.get("target") || effectiveTarget)
            const file = fd.get("file") as File
            setModalError("")
            setSubmitting(true)
            try {
              await store.upload(museumId, chosenTarget, file)
              onUploaded()
            } catch (err: unknown) {
              setModalError(err instanceof Error ? err.message : String(err))
            } finally {
              setSubmitting(false)
            }
          }}
          className="grid gap-3.5 text-xs"
        >
          <label className="grid gap-1 text-[0.91rem] font-semibold">
            Đối tượng
            <select
              name="target"
              value={effectiveTarget}
              onChange={(e) => setTarget(e.target.value)}
              disabled={loadingTargets && !options.length}
              className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-sm font-normal"
              required
            >
              {options.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.kind === "artifact" ? "[Hiện vật] " : "[Lưu niệm] "}
                  {x.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-[0.91rem] font-semibold">
            Ảnh hoặc video
            <input
              name="file"
              type="file"
              required
              accept=".jpg,.jpeg,.png,.webp,.mp4,.webm"
              className="rounded border border-[#a8b6aa] bg-white p-2 text-xs font-normal"
            />
          </label>

          <p className="text-xs text-[#53685f]">
            Ảnh tối đa 10 MB, video tối đa 10 MB. Tệp được tải lên qua Express.
          </p>

          {modalError && (
            <div role="alert" className="text-xs font-semibold text-[#9c3026]">
              {modalError}
            </div>
          )}

          <footer className="flex items-center justify-end gap-2 border-t border-[#d6ddd3] pt-3">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={submitting || !effectiveTarget}
              className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:opacity-60"
            >
              {submitting ? "Đang tải lên…" : "Thêm tệp"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export function AssetDetailModal({
  museumId,
  asset,
  store,
  onClose,
  onUpdated,
  onDeleted,
}: {
  museumId: string
  asset: ConnectedMediaAsset
  store: AdminBackendStore
  onClose: () => void
  onUpdated: () => void
  onDeleted: () => void
}) {
  const [sequence, setSequence] = useState(String(asset.sequence))
  const [primary, setPrimary] = useState(asset.primary)
  const [busy, setBusy] = useState(false)
  const [modalError, setModalError] = useState("")

  const targetName = store.resolveTargetName(museumId, asset.target, asset.entityName)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#162b25]/50 p-4"
    >
      <div className="max-h-full w-full max-w-[520px] space-y-3 overflow-y-auto overscroll-contain rounded-[8px] border border-[#d6ddd3] bg-white p-4 sm:p-7">
        <div>
          <h2
            id="asset-detail-title"
            className="font-heading text-[1.6rem] font-normal leading-tight break-all"
          >
            {asset.name}
          </h2>
          <p className="mt-1 text-xs text-[#53685f]">
            {asset.entityType === "artifact" ? "Hiện vật" : "Lưu niệm"} ·{" "}
            <strong className="text-[#202d2a]">{targetName}</strong>
          </p>
        </div>

        <div className="flex max-h-[45vh] items-center justify-center overflow-hidden rounded border border-[#d6ddd3] bg-[#edf2eb]">
          {asset.mime.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset.url}
              alt={asset.name}
              className="max-h-[45vh] max-w-full object-contain"
            />
          ) : (
            // biome-ignore lint/a11y/useMediaCaption: The media API does not store caption tracks for uploaded assets.
            <video src={asset.url} controls className="max-h-[45vh] max-w-full" />
          )}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (busy) return
            setBusy(true)
            setModalError("")
            try {
              await store.updateMedia(museumId, asset.id, Number(sequence), primary)
              onUpdated()
            } catch (err: unknown) {
              setModalError(err instanceof Error ? err.message : String(err))
            } finally {
              setBusy(false)
            }
          }}
          className="grid gap-3 text-xs"
        >
          <label className="grid gap-1 text-[0.91rem] font-semibold">
            Thứ tự
            <input
              name="sequence"
              type="number"
              min="0"
              step="1"
              required
              value={sequence}
              onChange={(e) => setSequence(e.target.value)}
              className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 font-mono text-sm font-normal"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input
              name="primary"
              type="checkbox"
              checked={primary}
              onChange={(e) => setPrimary(e.target.checked)}
              className="h-4 w-4 accent-[#184c40]"
            />
            <span>Tệp chính</span>
          </label>

          {modalError && (
            <div role="alert" className="text-xs font-semibold text-[#9c3026]">
              {modalError}
            </div>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#d6ddd3] pt-3">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                setModalError("")
                try {
                  await store.removeMedia(museumId, asset.id)
                  onDeleted()
                } catch (err: unknown) {
                  setModalError(err instanceof Error ? err.message : String(err))
                } finally {
                  setBusy(false)
                }
              }}
              className="cursor-pointer rounded border border-[#fecaca] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#991b1b] hover:bg-[#fee2e2] disabled:opacity-60"
            >
              Xóa tệp
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={busy}
                className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:opacity-60"
              >
                {busy ? "Đang lưu…" : "Lưu"}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  )
}
