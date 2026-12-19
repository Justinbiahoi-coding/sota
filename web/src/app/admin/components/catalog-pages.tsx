"use client"

import type { MediaEntityType } from "@/lib/api/types"
import { type AdminItem, type AdminKind, formatVND } from "@/lib/mock-data"
import { useState } from "react"
import { AdminApiError, type AdminBackendStore } from "../admin-api"
import { filterAndPaginateProducts, translateAdminError } from "../admin-utils"
import { ErrorRetryBanner, PaginationBar, StatusPill } from "./admin-badges"

const PRODUCT_PAGE_SIZE = 15

export function CatalogPageView({
  page,
  museumId,
  store,
  productQuery,
  outOfStockOnly,
  productPage,
  onProductQueryChange,
  onOutOfStockChange,
  onProductPageChange,
  onEditItem,
  onNotice,
}: {
  page: "museum" | "artifact" | "ticket" | "product"
  museumId: string
  store: AdminBackendStore
  productQuery: string
  outOfStockOnly: boolean
  productPage: number
  onProductQueryChange: (q: string) => void
  onOutOfStockChange: (only: boolean) => void
  onProductPageChange: (page: number) => void
  onEditItem: (item: AdminItem) => void
  onNotice: (message: string) => void
}) {
  const [availabilityError, setAvailabilityError] = useState("")
  const [pendingStopTicket, setPendingStopTicket] = useState<AdminItem | null>(null)
  const [togglingTicketId, setTogglingTicketId] = useState<string | null>(null)

  const listState =
    page === "artifact"
      ? store.artifactsState
      : page === "ticket"
        ? store.ticketsState
        : page === "product"
          ? store.productsState
          : null

  const isLoading = Boolean(listState && listState.museumId === museumId && listState.loading)
  const loadError = listState && listState.museumId === museumId ? listState.error : ""
  const rows =
    page === "museum"
      ? store.museums()
      : listState && listState.museumId === museumId
        ? listState.items
        : []

  const reloadCurrent = () => {
    if (page === "artifact") void store.loadArtifacts(museumId, true)
    else if (page === "ticket") void store.loadTicketTypes(museumId, true)
    else if (page === "product") void store.loadProducts(museumId, true)
  }

  const sectionTitle =
    page === "artifact"
      ? "Danh mục hiện vật"
      : page === "ticket"
        ? "Bảng giá vé"
        : page === "product"
          ? "Sản phẩm trong kho"
          : "Thông tin bảo tàng"

  const paginatedProducts =
    page === "product"
      ? filterAndPaginateProducts(
          rows,
          productQuery,
          outOfStockOnly,
          productPage,
          PRODUCT_PAGE_SIZE
        )
      : null

  const handleToggleTicketAvailability = async (ticket: AdminItem, nextAvailable: boolean) => {
    setAvailabilityError("")
    setTogglingTicketId(ticket.id)
    try {
      await store.setTicketAvailability(museumId, ticket.id, nextAvailable)
      onNotice(nextAvailable ? `Đã mở bán lại ${ticket.name}.` : `Đã ngừng bán ${ticket.name}.`)
    } catch (err) {
      setAvailabilityError(translateAdminError(err, "general"))
    } finally {
      setTogglingTicketId(null)
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-[1.25rem] font-bold text-[#202d2a]">{sectionTitle}</h2>

      {loadError && (
        <ErrorRetryBanner message={loadError} onRetry={reloadCurrent} retrying={isLoading} />
      )}

      {page === "ticket" && availabilityError && <ErrorRetryBanner message={availabilityError} />}

      {isLoading && !rows.length && (
        <div
          role="status"
          className="rounded-[6px] border border-[#d6ddd3] bg-white p-6 text-sm text-[#53685f]"
        >
          Đang tải dữ liệu…
        </div>
      )}

      {/* Page 6: Souvenir Products Table */}
      {page === "product" && paginatedProducts && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-[6px] border border-[#d6ddd3] bg-white p-4">
            <div className="flex flex-wrap items-end gap-4 flex-1 min-w-[240px]">
              <label className="grid w-full max-w-sm gap-1.5 text-xs font-semibold text-[#53685f]">
                <span>Tìm sản phẩm</span>
                <input
                  type="search"
                  value={productQuery}
                  onChange={(event) => {
                    onProductQueryChange(event.target.value)
                    onProductPageChange(1)
                  }}
                  placeholder="Tên hoặc SKU sản phẩm"
                  className="rounded border border-[#a8b6aa] bg-white px-3 py-1.5 text-sm font-normal text-[#202d2a] focus:outline-[#184c40]"
                />
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#d6ddd3] bg-[#f7f6ef] px-3 py-2 text-xs font-semibold text-[#202d2a] hover:bg-[#edf2eb]">
                <input
                  type="checkbox"
                  checked={outOfStockOnly}
                  onChange={(event) => {
                    onOutOfStockChange(event.target.checked)
                    onProductPageChange(1)
                  }}
                  className="h-4 w-4 accent-[#184c40]"
                />
                <span>Hết hàng</span>
              </label>
            </div>

            <p aria-live="polite" className="text-xs font-semibold text-[#53685f]">
              {paginatedProducts.total} / {rows.length} sản phẩm
            </p>
          </div>

          {paginatedProducts.items.length > 0 ? (
            <div className="rounded-[6px] border border-[#d6ddd3] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#d6ddd3] bg-[#f7f6ef] text-xs font-semibold text-[#53685f]">
                      <th className="px-4 py-3">Sản phẩm</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3 text-right">Giá bán</th>
                      <th className="px-4 py-3 text-right">Tồn kho</th>
                      <th className="px-4 py-3">Trạng thái</th>
                      <th className="px-4 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5ebe3]">
                    {paginatedProducts.items.map((item) => {
                      const stockNum = Number(item.fields.stock ?? 0)
                      return (
                        <tr key={item.id} className="hover:bg-[#fcfbf9]">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#202d2a]">{item.name}</div>
                            {item.fields.description && (
                              <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-[#53685f]">
                                {item.fields.description}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-[#53685f]">
                            {item.fields.code || "—"}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#202d2a] whitespace-nowrap">
                            {formatVND(Number(item.fields.price ?? 0))}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs whitespace-nowrap">
                            <span
                              className={
                                stockNum === 0 ? "font-semibold text-[#991b1b]" : "text-[#202d2a]"
                              }
                            >
                              {stockNum}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <StatusPill status={item.status} />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onEditItem(item)}
                              className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
                            >
                              Chỉnh sửa
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="px-4 pb-3">
                <PaginationBar
                  total={paginatedProducts.total}
                  limit={PRODUCT_PAGE_SIZE}
                  offset={(paginatedProducts.page - 1) * PRODUCT_PAGE_SIZE}
                  onPageChange={(nextOffset) =>
                    onProductPageChange(Math.floor(nextOffset / PRODUCT_PAGE_SIZE) + 1)
                  }
                  noun="sản phẩm"
                />
              </div>
            </div>
          ) : (
            !isLoading && (
              <p className="rounded border border-dashed border-[#92a598] p-6 text-center text-sm text-[#53685f]">
                {productQuery.trim() || outOfStockOnly
                  ? "Không tìm thấy sản phẩm phù hợp với bộ lọc."
                  : "Chưa có sản phẩm lưu niệm cho bảo tàng này."}
              </p>
            )
          )}
        </div>
      )}

      {/* Pages 2, 3, 4: Museum, Artifact, Ticket Type lists */}
      {page !== "product" && (
        <>
          <div className="space-y-3">
            {rows.map((item) => {
              const details: string[] = []
              if (page === "museum") {
                if (item.fields.slug) details.push(`Slug · ${item.fields.slug}`)
                if (item.fields.city) details.push(item.fields.city)
                if (item.fields.address) details.push(item.fields.address)
              } else {
                if (item.fields.code) details.push(`Mã danh mục · ${item.fields.code}`)
                if (item.fields.period) details.push(`Niên đại · ${item.fields.period}`)
                if (item.fields.price) details.push(formatVND(Number(item.fields.price)))
              }

              return (
                <article
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#d6ddd3] bg-white p-4"
                >
                  <div className="min-w-[140px] flex-1 space-y-1">
                    <h3 className="text-[1.06rem] font-bold text-[#202d2a]">{item.name}</h3>
                    {details.length > 0 && (
                      <p className="text-xs text-[#53685f]">{details.join(" · ")}</p>
                    )}
                    {item.fields.description && (
                      <p className="line-clamp-2 text-xs text-[#53685f]">
                        {item.fields.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusPill status={item.status} />
                    {page === "ticket" && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditItem(item)}
                          className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
                        >
                          Chỉnh sửa
                        </button>
                        {item.status === "available" ? (
                          <button
                            type="button"
                            disabled={togglingTicketId === item.id}
                            onClick={() => {
                              setAvailabilityError("")
                              setPendingStopTicket(item)
                            }}
                            className="cursor-pointer rounded border border-[#fecaca] bg-white px-3 py-1.5 text-xs font-semibold text-[#991b1b] hover:bg-[#fee2e2] disabled:opacity-50"
                          >
                            Ngừng bán
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={togglingTicketId === item.id}
                            onClick={() => void handleToggleTicketAvailability(item, true)}
                            className="cursor-pointer rounded border border-[#184c40] bg-[#184c40] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:opacity-50"
                          >
                            {togglingTicketId === item.id ? "Đang cập nhật…" : "Mở bán lại"}
                          </button>
                        )}
                      </>
                    )}

                    {page === "artifact" && (
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
                      >
                        Chi tiết
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>

          {!isLoading && !rows.length && (
            <p className="rounded border border-dashed border-[#92a598] p-6 text-center text-sm text-[#53685f]">
              Chưa có bản ghi cho bảo tàng này.
            </p>
          )}

          {page === "ticket" && (
            <p className="mt-3 text-xs text-[#53685f]">Vé bảo tàng dùng các khung giờ cố định.</p>
          )}
        </>
      )}

      {/* Confirmation dialog for Ngừng bán loại vé */}
      {pendingStopTicket && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stop-ticket-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#162b25]/50 p-4"
        >
          <div className="w-full max-w-[440px] space-y-4 rounded-[8px] border border-[#d6ddd3] bg-white p-5 sm:p-6">
            <h3 id="stop-ticket-title" className="font-heading text-2xl font-normal text-[#202d2a]">
              Xác nhận ngừng bán loại vé
            </h3>
            <p className="text-sm text-[#53685f]">
              Bạn có chắc muốn ngừng bán loại vé{" "}
              <strong className="text-[#202d2a]">{pendingStopTicket.name}</strong>? Lượt mua mới sẽ
              bị từ chối; vé đã mua trước đó vẫn được soát bình thường.
            </p>
            <div className="flex items-center justify-end gap-2 border-t border-[#d6ddd3] pt-3">
              <button
                type="button"
                onClick={() => setPendingStopTicket(null)}
                className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = pendingStopTicket
                  setPendingStopTicket(null)
                  await handleToggleTicketAvailability(target, false)
                }}
                className="cursor-pointer rounded bg-[#991b1b] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#7f1d1d]"
              >
                Xác nhận ngừng bán
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function ItemEditorModal({
  kind,
  museumId,
  item,
  store,
  onClose,
  onSaved,
  onOpenMediaForEntity,
}: {
  kind: Exclude<AdminKind, "exhibit">
  museumId: string
  item: AdminItem | null
  store: AdminBackendStore
  onClose: () => void
  onSaved: (savedName: string) => void
  onOpenMediaForEntity: (entityType: MediaEntityType, entityId: string) => void
}) {
  const isEditing = Boolean(item)
  const [name, setName] = useState(item?.name ?? "")
  const [slug, setSlug] = useState(item?.fields.slug ?? "")
  const [city, setCity] = useState(item?.fields.city ?? "")
  const [address, setAddress] = useState(item?.fields.address ?? "")
  const [code, setCode] = useState(item?.fields.code ?? "")
  const [period, setPeriod] = useState(item?.fields.period ?? "")
  const [price, setPrice] = useState(
    item?.fields.price ?? (kind === "ticket" ? "60000" : kind === "product" ? "45000" : "")
  )
  const [stock, setStock] = useState(item?.fields.stock ?? "10")
  const [description, setDescription] = useState(item?.fields.description ?? "")
  const [status, setStatus] = useState(item?.status ?? (kind === "museum" ? "draft" : "published"))
  const [submitting, setSubmitting] = useState(false)
  const [modalError, setModalError] = useState("")
  const [skuError, setSkuError] = useState("")

  const titleNoun =
    kind === "museum"
      ? "bảo tàng"
      : kind === "artifact"
        ? "hiện vật"
        : kind === "ticket"
          ? "loại vé"
          : "sản phẩm"

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#162b25]/50 p-4"
    >
      <div className="max-h-full w-full max-w-[520px] overflow-y-auto overscroll-contain rounded-[8px] border border-[#d6ddd3] bg-white p-4 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="item-editor-title"
            className="font-heading text-[1.85rem] font-normal leading-tight"
          >
            {isEditing ? `Chỉnh sửa ${titleNoun}` : `Thêm ${titleNoun}`}
          </h2>

          {isEditing && item && (kind === "artifact" || kind === "product") && (
            <button
              type="button"
              onClick={() =>
                onOpenMediaForEntity(kind === "artifact" ? "artifact" : "souvenir", item.id)
              }
              className="cursor-pointer rounded border border-[#d6ddd3] bg-[#f7f6ef] px-3 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
            >
              Xem thư viện media →
            </button>
          )}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (submitting) return
            setModalError("")
            setSkuError("")

            const fields: Record<string, string> = { description: description.trim() }
            if (kind === "museum") {
              fields.slug = slug.trim()
              fields.city = city.trim()
              fields.address = address.trim()
            } else if (kind === "artifact") {
              fields.code = code.trim()
              fields.period = period.trim()
            } else if (kind === "ticket") {
              fields.price = price.trim()
            } else if (kind === "product") {
              fields.code = code.trim()
              fields.price = price.trim()
              fields.stock = stock.trim()
            }

            setSubmitting(true)
            try {
              await store.save(museumId, kind, item ? item.id : "", name.trim(), status, fields)
              onSaved(name.trim())
            } catch (err: unknown) {
              if (
                kind === "product" &&
                err instanceof AdminApiError &&
                err.code === "duplicate_sku"
              ) {
                setSkuError(translateAdminError(err, "product"))
              } else {
                setModalError(translateAdminError(err, kind === "product" ? "product" : "general"))
              }
            } finally {
              setSubmitting(false)
            }
          }}
          className="grid gap-3.5 text-xs"
        >
          <label className="grid gap-1 text-[0.91rem] font-semibold">
            Tên
            <input
              name="name"
              type="text"
              required
              maxLength={160}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-sm font-normal"
            />
          </label>

          {kind === "museum" && (
            <>
              <label className="grid gap-1 text-[0.91rem] font-semibold">
                Slug
                <input
                  name="slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 font-mono text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-[0.91rem] font-semibold">
                Thành phố
                <input
                  name="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-[0.91rem] font-semibold">
                Địa chỉ
                <input
                  name="address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-sm font-normal"
                />
              </label>
            </>
          )}

          {kind === "artifact" && (
            <>
              <label className="grid gap-1 text-[0.91rem] font-semibold">
                Mã danh mục
                <input
                  name="code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 font-mono text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-[0.91rem] font-semibold">
                Niên đại
                <input
                  name="period"
                  type="text"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-sm font-normal"
                />
              </label>
            </>
          )}

          {kind === "ticket" && (
            <label className="grid gap-1 text-[0.91rem] font-semibold">
              Giá (VND)
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 font-mono text-sm font-normal"
              />
            </label>
          )}

          {kind === "product" && (
            <>
              <div className="grid gap-1">
                <label className="grid gap-1 text-[0.91rem] font-semibold">
                  <span>
                    Mã danh mục (SKU){!isEditing ? " *" : " (có thể để trống với bản ghi cũ)"}
                  </span>
                  <input
                    name="code"
                    type="text"
                    required={!isEditing}
                    aria-invalid={Boolean(skuError)}
                    aria-describedby={skuError ? "sku-error" : undefined}
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value)
                      if (skuError) setSkuError("")
                    }}
                    className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 font-mono text-sm font-normal"
                  />
                </label>
                {skuError && (
                  <p id="sku-error" role="alert" className="text-xs font-semibold text-[#9c3026]">
                    {skuError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-[0.91rem] font-semibold">
                  Giá (VND)
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 font-mono text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-[0.91rem] font-semibold">
                  Tồn kho
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 font-mono text-sm font-normal"
                  />
                </label>
              </div>
            </>
          )}

          <label className="grid gap-1 text-[0.91rem] font-semibold">
            Mô tả
            <textarea
              name="description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="resize-y rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-sm font-normal"
            />
          </label>

          {kind !== "ticket" && (
            <label className="grid gap-1 text-[0.91rem] font-semibold">
              Trạng thái
              <select
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded border border-[#a8b6aa] bg-white px-2.5 py-1.5 text-sm font-normal"
              >
                <option value="published">Đã xuất bản</option>
                <option value="draft">Bản nháp</option>
                <option value="archived">Đã lưu trữ</option>
              </select>
            </label>
          )}

          {modalError && (
            <div id="form-error" role="alert" className="text-xs font-semibold text-[#9c3026]">
              {modalError}
            </div>
          )}

          <footer className="flex items-center justify-end gap-2 border-t border-[#d6ddd3] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:opacity-60"
            >
              {submitting ? "Đang lưu…" : "Lưu"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}
