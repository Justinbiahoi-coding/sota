"use client"

import type { AdminReportKind, MediaEntityType } from "@/lib/api/types"
import type { AdminItem, AdminKind } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { AdminAccess } from "./admin-access"
import {
  AdminBackendStore,
  AdminRequestAbortedError,
  type ConnectedMediaAsset,
  type ConnectedOrder,
} from "./admin-api"
import {
  type OverviewPeriodMode,
  formatVietnamDateTime,
  getVietnamDateKey,
  translateAdminError,
} from "./admin-utils"
import { CatalogPageView, ItemEditorModal } from "./components/catalog-pages"
import { GatePageView, RedeemTicketModal } from "./components/gate-page"
import { AssetDetailModal, MediaPageView, UploadMediaModal } from "./components/media-page"
import { OrderDetailModal } from "./components/order-detail-modal"
import { OrdersPageView } from "./components/orders-page"
import { OverviewPage } from "./components/overview-page"
import { ReportPageView } from "./components/report-page"

type PageId =
  | "home"
  | "museum"
  | "artifact"
  | "ticket"
  | "gate"
  | "product"
  | "order"
  | "media"
  | "report"

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: "home", label: "Tổng quan" },
  { id: "museum", label: "Bảo tàng" },
  { id: "artifact", label: "Hiện vật" },
  { id: "ticket", label: "Loại vé" },
  { id: "gate", label: "Soát vé" },
  { id: "product", label: "Lưu niệm" },
  { id: "order", label: "Đơn hàng" },
  { id: "media", label: "Thư viện media" },
  { id: "report", label: "Thống kê" },
]

export default function AdminPortalPage() {
  const [adminStore] = useState(() => new AdminBackendStore())
  useSyncExternalStore(adminStore.subscribe, adminStore.snapshot, adminStore.snapshot)

  const role = adminStore.role
  const museumId = adminStore.selectedMuseum

  const [page, setPage] = useState<PageId>("home")
  const [navigationOpen, setNavigationOpen] = useState(false)
  const contentRef = useRef<HTMLElement>(null)

  // Overview state
  const [overviewMode, setOverviewMode] = useState<OverviewPeriodMode>("day")

  // Product table filters
  const [productQuery, setProductQuery] = useState("")
  const [outOfStockOnly, setOutOfStockOnly] = useState(false)
  const [productPage, setProductPage] = useState(1)

  // Gate filters & pagination
  const [gateVisitDate, setGateVisitDate] = useState("")
  const [gateStatusFilter, setGateStatusFilter] = useState("")
  const [gateOffset, setGateOffset] = useState(0)

  // Shop orders filters & pagination (default "confirmed" = Chờ giao)
  const [shopStatusFilter, setShopStatusFilter] = useState("confirmed")
  const [shopOffset, setShopOffset] = useState(0)

  // Media filters & pagination
  const [mediaEntityType, setMediaEntityType] = useState<"" | MediaEntityType>("")
  const [mediaEntityId, setMediaEntityId] = useState("")
  const [mediaOffset, setMediaOffset] = useState(0)

  // Report date range
  const [reportFrom, setReportFrom] = useState("")
  const [reportTo, setReportTo] = useState("")
  const [reportKind, setReportKind] = useState<AdminReportKind>("ticket")

  // Notices & Modals
  const [notice, setNotice] = useState<string | null>(null)
  const [modalType, setModalType] = useState<
    | "edit-item"
    | "create-museum"
    | "order-detail"
    | "redeem-ticket"
    | "upload-media"
    | "asset-detail"
    | null
  >(null)
  const [editingItem, setEditingItem] = useState<AdminItem | null>(null)
  const [detailOrder, setDetailOrder] = useState<ConnectedOrder | null>(null)
  const [redeemPrefill, setRedeemPrefill] = useState("")
  const [selectedAsset, setSelectedAsset] = useState<ConnectedMediaAsset | null>(null)

  const showNotice = useCallback((msg: string) => {
    setNotice(msg)
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev))
    }, 4500)
  }, [])

  // Mount & auth lifecycle (does NOT load business data before museum is selected)
  useEffect(() => {
    queueMicrotask(() => {
      setGateVisitDate((prev) => prev || getVietnamDateKey(0))
      setReportFrom((prev) => prev || getVietnamDateKey(-29))
      setReportTo((prev) => prev || getVietnamDateKey(0))
    })
    void adminStore.initialize()
    const unsubscribeAuth = adminStore.watchAuth()
    const unsubscribeStore = adminStore.subscribe(() => {
      if (!adminStore.profile || !adminStore.selectedMuseum) {
        setModalType(null)
        setEditingItem(null)
        setDetailOrder(null)
        setSelectedAsset(null)
      }
    })
    const refreshAccess = () => {
      void adminStore.revalidateAccess()
    }
    window.addEventListener("focus", refreshAccess)
    return () => {
      unsubscribeAuth()
      unsubscribeStore()
      window.removeEventListener("focus", refreshAccess)
    }
  }, [adminStore])

  // Per-screen data fetching triggers ONLY when authenticated & a museum is selected
  useEffect(() => {
    if (!museumId || !adminStore.profile || adminStore.loading) return

    if (page === "home") {
      void adminStore.loadOverviewStats(museumId, overviewMode)
    } else if (page === "artifact") {
      void adminStore.loadArtifacts(museumId)
    } else if (page === "ticket") {
      void adminStore.loadTicketTypes(museumId)
    } else if (page === "product") {
      void adminStore.loadProducts(museumId)
    } else if (page === "gate") {
      const effectiveDate = gateVisitDate || getVietnamDateKey(0)
      void adminStore.loadTicketOrders(museumId, {
        visitDate: effectiveDate,
        status: gateStatusFilter,
        limit: 20,
        offset: gateOffset,
      })
    } else if (page === "order") {
      void adminStore.loadShopOrders(museumId, {
        status: shopStatusFilter,
        limit: 20,
        offset: shopOffset,
      })
    } else if (page === "media") {
      void adminStore.loadMedia(museumId, {
        entityType: mediaEntityType,
        entityId: mediaEntityId,
        limit: 24,
        offset: mediaOffset,
      })
    } else if (page === "report") {
      void adminStore.loadReportStats(
        museumId,
        reportFrom || getVietnamDateKey(-29),
        reportTo || getVietnamDateKey(0),
        reportKind
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    adminStore,
    adminStore.profile,
    adminStore.loading,
    museumId,
    page,
    overviewMode,
    gateVisitDate,
    gateStatusFilter,
    gateOffset,
    shopStatusFilter,
    shopOffset,
    mediaEntityType,
    mediaEntityId,
    mediaOffset,
    reportKind,
  ])

  useEffect(() => {
    if (page !== "home" || overviewMode !== "day" || !museumId || !adminStore.overviewState.to)
      return
    const midnight = Date.parse(`${getVietnamDateKey(1)}T00:00:00+07:00`)
    const timer = window.setTimeout(() => {
      void adminStore.loadOverviewStats(museumId, "day")
    }, midnight - Date.now())
    return () => window.clearTimeout(timer)
  }, [adminStore, adminStore.overviewState.to, museumId, overviewMode, page])

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0
  }, [page, museumId])

  const accessibleMuseums = adminStore.museums()
  const activeMuseum = useMemo(
    () => accessibleMuseums.find((m) => m.id === museumId) ?? null,
    [accessibleMuseums, museumId]
  )

  const resetScreenFilters = useCallback(() => {
    setProductQuery("")
    setOutOfStockOnly(false)
    setProductPage(1)
    setGateVisitDate(getVietnamDateKey(0))
    setGateStatusFilter("")
    setGateOffset(0)
    setShopStatusFilter("confirmed")
    setShopOffset(0)
    setMediaEntityType("")
    setMediaEntityId("")
    setMediaOffset(0)
  }, [])

  const navigateToPage = useCallback(
    (
      nextPage: PageId,
      options?: { orderStatus?: string; mediaType?: "" | MediaEntityType; mediaEntityId?: string }
    ) => {
      setModalType(null)
      setEditingItem(null)
      setDetailOrder(null)
      setSelectedAsset(null)
      setPage(nextPage)

      if (nextPage === "gate") {
        setGateVisitDate(getVietnamDateKey(0))
        setGateStatusFilter("")
        setGateOffset(0)
      } else if (nextPage === "order") {
        setShopStatusFilter(options?.orderStatus ?? "confirmed")
        setShopOffset(0)
      } else if (nextPage === "media") {
        setMediaEntityType(options?.mediaType ?? "")
        setMediaEntityId(options?.mediaEntityId ?? "")
        setMediaOffset(0)
      } else if (nextPage === "product") {
        setProductQuery("")
        setOutOfStockOnly(false)
        setProductPage(1)
      }
    },
    []
  )

  const handleLogout = async () => {
    try {
      await adminStore.signOut()
      setPage("home")
      setModalType(null)
      setNavigationOpen(false)
      resetScreenFilters()
    } catch (error) {
      showNotice(error instanceof Error ? error.message : "Không đăng xuất được.")
    }
  }

  const handleReloadCurrentScreen = () => {
    setModalType(null)
    if (!museumId) {
      void adminStore.initialize()
      return
    }
    if (page === "home") void adminStore.loadOverviewStats(museumId, overviewMode)
    else if (page === "museum") void adminStore.initialize({ preserveSelected: true })
    else if (page === "artifact") void adminStore.loadArtifacts(museumId, true)
    else if (page === "ticket") void adminStore.loadTicketTypes(museumId, true)
    else if (page === "product") void adminStore.loadProducts(museumId, true)
    else if (page === "gate") {
      void adminStore.loadTicketOrders(museumId, {
        visitDate: gateVisitDate,
        status: gateStatusFilter,
        limit: 20,
        offset: gateOffset,
      })
    } else if (page === "order") {
      void adminStore.loadShopOrders(museumId, {
        status: shopStatusFilter,
        limit: 20,
        offset: shopOffset,
      })
    } else if (page === "media") {
      void adminStore.loadMedia(museumId, {
        entityType: mediaEntityType,
        entityId: mediaEntityId,
        limit: 24,
        offset: mediaOffset,
      })
    } else if (page === "report") {
      void adminStore.loadReportStats(museumId, reportFrom, reportTo, reportKind)
    }
  }

  const handleOpenOrderDetail = async (order: ConnectedOrder) => {
    try {
      const fullOrder = await adminStore.loadOrderDetail(museumId, order.id, order.kind)
      setDetailOrder(fullOrder)
      setModalType("order-detail")
    } catch (err) {
      if (err instanceof AdminRequestAbortedError) return
      showNotice(translateAdminError(err, "order"))
    }
  }

  if (!adminStore.ready || adminStore.loading) {
    return (
      <div className="p-4 sm:p-6" role="status">
        Đang tải quyền và dữ liệu quản trị…
      </div>
    )
  }

  if (!adminStore.profile || !accessibleMuseums.length || !museumId || !activeMuseum) {
    return <AdminAccess store={adminStore} />
  }

  return (
    <div className="h-full font-sans text-[#202d2a]">
      {adminStore.saving && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-white/60 text-sm font-semibold text-[#184c40]"
          role="status"
        >
          Đang xử lý…
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-50 max-w-[92vw] -translate-x-1/2 rounded bg-[#203e33] px-5 py-2.5 text-sm text-white"
        >
          {notice}
        </div>
      )}

      <div className="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[clamp(11rem,22vw,14.6875rem)_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col bg-[#184c40] px-4 text-white md:px-5">
          <div className="flex shrink-0 items-center justify-between gap-3 py-3 md:pb-4 md:pt-5">
            <div className="font-heading text-3xl leading-[0.95] tracking-tight md:text-[40px]">
              SOTA
              <small className="mt-1 block font-sans text-[10px] font-semibold uppercase tracking-[1.6px] text-[#d4e2d7] md:mt-2">
                QUẢN TRỊ BẢO TÀNG
              </small>
            </div>
            <button
              type="button"
              aria-controls="admin-navigation"
              aria-expanded={navigationOpen}
              onClick={() => setNavigationOpen((open) => !open)}
              className="rounded border border-[#749187] px-3 py-2 text-sm font-semibold hover:bg-white/10 md:hidden"
            >
              Menu quản trị
            </button>
          </div>

          <div
            id="admin-navigation"
            className={cn(
              "max-h-[50dvh] min-h-0 flex-1 flex-col justify-between gap-4 overflow-y-auto overscroll-none pb-4 md:flex md:max-h-none",
              navigationOpen ? "flex" : "hidden"
            )}
          >
            <nav aria-label="Chức năng quản trị" className="grid shrink-0 gap-1 max-md:grid-cols-2">
              {NAV_ITEMS.map((item) => {
                const isActive = page === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => {
                      navigateToPage(item.id)
                      if (navigationOpen) contentRef.current?.focus({ preventScroll: true })
                      setNavigationOpen(false)
                    }}
                    className={cn(
                      "w-full cursor-pointer rounded px-3.5 py-2 text-left text-sm font-semibold",
                      isActive
                        ? "bg-[#326656] text-white"
                        : "text-[#e8f0e8] hover:bg-[#326656]/70 hover:text-white"
                    )}
                  >
                    {item.label}
                  </button>
                )
              })}
            </nav>

            <div className="shrink-0 space-y-2 border-t border-[#749187]/40 pt-3 text-xs text-[#d8e6dc]">
              <p className="text-[0.85rem] font-medium">
                {role === "super_admin" ? "Quản trị hệ thống" : "Quản trị bảo tàng"}
              </p>
              <p className="leading-relaxed">
                {role === "super_admin"
                  ? "Phạm vi quản lý: tất cả bảo tàng. Có quyền tạo bảo tàng mới."
                  : "Phạm vi quản lý: các bảo tàng được phân công có quyền đang hoạt động."}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded border border-[#749187] bg-transparent px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Đăng xuất
                </button>
                <Link
                  href="/"
                  className="rounded border border-[#749187] bg-transparent px-2.5 py-1 text-center text-xs font-semibold text-[#d8e6dc] hover:bg-white/10 hover:text-white"
                >
                  Trang web ↗
                </Link>
              </div>
            </div>
          </div>
        </aside>

        <section
          ref={contentRef}
          aria-label="Nội dung quản trị"
          tabIndex={-1}
          className="mx-auto flex min-h-0 w-full min-w-0 max-w-[1520px] flex-col justify-between overflow-y-auto overscroll-none px-4 py-4 wrap-anywhere sm:px-6 lg:px-8 2xl:px-12"
        >
          <div>
            {adminStore.error && (
              <p
                role="alert"
                className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded border border-[#fecaca] bg-red-50 p-3 text-xs text-red-800"
              >
                <span>{adminStore.error}</span>
                <button
                  type="button"
                  onClick={() => void adminStore.initialize({ preserveSelected: true })}
                  className="cursor-pointer rounded border border-[#fca5a5] bg-white px-2.5 py-1 font-semibold"
                >
                  Thử lại
                </button>
              </p>
            )}

            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d6ddd3] pb-3 text-[0.9rem] text-[#53685f]">
              <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 font-semibold">
                <span>Bảo tàng quản lý:</span>
                <select
                  id="museum-switch"
                  value={museumId}
                  onChange={(e) => {
                    setModalType(null)
                    setEditingItem(null)
                    setDetailOrder(null)
                    setSelectedAsset(null)
                    resetScreenFilters()
                    setPage("home")
                    adminStore.selectMuseum(e.target.value)
                  }}
                  className="min-w-0 max-w-full rounded border border-[#a8b6aa] bg-transparent px-2.5 py-1 font-bold text-[#202d2a] focus:outline-[#bb763c]"
                >
                  {accessibleMuseums.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.fields.city || "Việt Nam"})
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                {accessibleMuseums.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      resetScreenFilters()
                      setPage("home")
                      adminStore.clearSelectedMuseum()
                    }}
                    className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-2.5 py-1 text-xs font-semibold text-[#53685f] hover:bg-[#edf2eb] hover:text-[#184c40]"
                  >
                    Đổi bảo tàng
                  </button>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ddd3] bg-white px-3 py-1 text-[#184c40]">
                  <span className="font-bold">
                    {adminStore.profile.display_name || "Quản trị viên"}
                  </span>
                  <span className="text-[#749187]">·</span>
                  <span className="text-[10px] uppercase tracking-wider text-[#53685f]">
                    {role === "super_admin" ? "Super Admin" : "Admin Bảo tàng"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#587e54]" />
                  Đã kết nối Express
                </span>
                <button
                  type="button"
                  onClick={handleReloadCurrentScreen}
                  className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-2.5 py-1 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
                >
                  Tải lại dữ liệu
                </button>
              </div>
            </div>

            {/* Page Heading & Actions */}
            <div className="my-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#d6ddd3] pb-2">
              <h1 className="font-heading text-[clamp(2rem,3.2vw,2.8rem)] leading-[1.1] tracking-tight">
                {NAV_ITEMS.find((n) => n.id === page)?.label}
              </h1>

              <div className="flex flex-wrap items-center gap-2">
                {page === "museum" && (
                  <>
                    {role === "super_admin" && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(null)
                          setModalType("create-museum")
                        }}
                        className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
                      >
                        Thêm bảo tàng
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(activeMuseum)
                        setModalType("edit-item")
                      }}
                      className="cursor-pointer rounded bg-[#184c40] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34]"
                    >
                      Sửa thông tin
                    </button>
                  </>
                )}

                {page === "artifact" && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null)
                      setModalType("edit-item")
                    }}
                    className="cursor-pointer rounded bg-[#184c40] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34]"
                  >
                    Thêm hiện vật
                  </button>
                )}

                {page === "ticket" && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null)
                      setModalType("edit-item")
                    }}
                    className="cursor-pointer rounded bg-[#184c40] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34]"
                  >
                    Thêm loại vé
                  </button>
                )}

                {page === "gate" && (
                  <button
                    type="button"
                    onClick={() => {
                      setRedeemPrefill("")
                      setModalType("redeem-ticket")
                    }}
                    className="cursor-pointer rounded bg-[#184c40] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34]"
                  >
                    Nhập mã vé
                  </button>
                )}

                {page === "product" && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null)
                      setModalType("edit-item")
                    }}
                    className="cursor-pointer rounded bg-[#184c40] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34]"
                  >
                    Thêm sản phẩm
                  </button>
                )}

                {page === "media" && (
                  <button
                    type="button"
                    onClick={() => setModalType("upload-media")}
                    className="cursor-pointer rounded bg-[#184c40] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34]"
                  >
                    Thêm tệp
                  </button>
                )}
              </div>
            </div>

            {/* Page Bodies */}
            {page === "home" && (
              <OverviewPage
                museumId={museumId}
                overview={adminStore.overviewState}
                mode={overviewMode}
                onModeChange={(nextMode) => setOverviewMode(nextMode)}
                onApply={() => void adminStore.loadOverviewStats(museumId, overviewMode)}
                onNavigate={(nextPage, opts) => navigateToPage(nextPage, opts)}
              />
            )}

            {(page === "museum" ||
              page === "artifact" ||
              page === "ticket" ||
              page === "product") && (
              <CatalogPageView
                page={page}
                museumId={museumId}
                store={adminStore}
                productQuery={productQuery}
                outOfStockOnly={outOfStockOnly}
                productPage={productPage}
                onProductQueryChange={setProductQuery}
                onOutOfStockChange={setOutOfStockOnly}
                onProductPageChange={setProductPage}
                onEditItem={(item) => {
                  setEditingItem(item)
                  setModalType("edit-item")
                }}
                onNotice={showNotice}
              />
            )}

            {page === "gate" && (
              <GatePageView
                museumId={museumId}
                gateState={adminStore.gateOrdersState}
                visitDate={gateVisitDate}
                statusFilter={gateStatusFilter}
                onVisitDateChange={(nextDate) => {
                  setGateVisitDate(nextDate)
                  setGateOffset(0)
                }}
                onStatusFilterChange={(nextStatus) => {
                  setGateStatusFilter(nextStatus)
                  setGateOffset(0)
                }}
                onPageChange={(nextOffset) => setGateOffset(nextOffset)}
                onRetry={() =>
                  void adminStore.loadTicketOrders(museumId, {
                    visitDate: gateVisitDate,
                    status: gateStatusFilter,
                    limit: 20,
                    offset: gateOffset,
                  })
                }
                onOpenDetail={(order) => void handleOpenOrderDetail(order)}
                onOpenRedeem={(prefill) => {
                  setRedeemPrefill(prefill ?? "")
                  setModalType("redeem-ticket")
                }}
              />
            )}

            {page === "order" && (
              <OrdersPageView
                museumId={museumId}
                ordersState={adminStore.shopOrdersState}
                statusFilter={shopStatusFilter}
                onStatusFilterChange={(nextStatus) => {
                  setShopStatusFilter(nextStatus)
                  setShopOffset(0)
                }}
                onPageChange={(nextOffset) => setShopOffset(nextOffset)}
                onRetry={() =>
                  void adminStore.loadShopOrders(museumId, {
                    status: shopStatusFilter,
                    limit: 20,
                    offset: shopOffset,
                  })
                }
                onOpenDetail={(order) => void handleOpenOrderDetail(order)}
              />
            )}

            {page === "media" && (
              <MediaPageView
                museumId={museumId}
                store={adminStore}
                mediaState={adminStore.mediaState}
                entityType={mediaEntityType}
                entityId={mediaEntityId}
                onEntityTypeChange={(nextType) => {
                  setMediaEntityType(nextType)
                  setMediaEntityId("")
                  setMediaOffset(0)
                }}
                onClearEntityId={() => {
                  setMediaEntityId("")
                  setMediaOffset(0)
                }}
                onPageChange={(nextOffset) => setMediaOffset(nextOffset)}
                onRetry={() =>
                  void adminStore.loadMedia(museumId, {
                    entityType: mediaEntityType,
                    entityId: mediaEntityId,
                    limit: 24,
                    offset: mediaOffset,
                  })
                }
                onSelectAsset={(asset) => {
                  setSelectedAsset(asset)
                  setModalType("asset-detail")
                }}
              />
            )}

            {page === "report" && (
              <ReportPageView
                museumId={museumId}
                reportState={adminStore.reportState}
                from={reportFrom}
                to={reportTo}
                kind={reportKind}
                onKindChange={setReportKind}
                onFromChange={setReportFrom}
                onToChange={setReportTo}
                onApply={() =>
                  void adminStore.loadReportStats(museumId, reportFrom, reportTo, reportKind)
                }
                onPageChange={(offset) => {
                  const { from, to } = adminStore.reportState
                  void adminStore.loadReportStats(museumId, from, to, reportKind, offset)
                }}
              />
            )}
          </div>

          <div className="mt-8 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#d6ddd3] pt-4 text-xs text-[#53685f]">
            <span>SOTA Admin</span>
            <span>Múi giờ Asia/Ho_Chi_Minh (UTC+7)</span>
          </div>
        </section>
      </div>

      {/* Modals */}
      {(modalType === "edit-item" || modalType === "create-museum") && (
        <ItemEditorModal
          kind={modalType === "create-museum" ? "museum" : (page as Exclude<AdminKind, "exhibit">)}
          museumId={museumId}
          item={modalType === "create-museum" ? null : editingItem}
          store={adminStore}
          onClose={() => {
            setModalType(null)
            setEditingItem(null)
          }}
          onSaved={(savedName) => {
            setModalType(null)
            setEditingItem(null)
            showNotice(`Đã lưu ${savedName}.`)
          }}
          onOpenMediaForEntity={(entityType, entityId) => {
            navigateToPage("media", { mediaType: entityType, mediaEntityId: entityId })
          }}
        />
      )}

      {modalType === "redeem-ticket" && (
        <RedeemTicketModal
          museumId={museumId}
          initialCode={redeemPrefill}
          store={adminStore}
          onClose={() => setModalType(null)}
          onRedeemed={(res) => {
            setModalType(null)
            const timeLabel = res.usedAt ? ` lúc ${formatVietnamDateTime(res.usedAt)}` : ""
            showNotice(`Đã ghi nhận vào cửa (${res.entryCode})${timeLabel}.`)
          }}
        />
      )}

      {modalType === "order-detail" && detailOrder && (
        <OrderDetailModal
          museumId={museumId}
          order={detailOrder}
          store={adminStore}
          onClose={() => {
            setModalType(null)
            setDetailOrder(null)
          }}
          onUpdated={(msg) => {
            setModalType(null)
            setDetailOrder(null)
            showNotice(msg)
          }}
          onRefreshOrder={(latest) => setDetailOrder(latest)}
        />
      )}

      {modalType === "upload-media" && (
        <UploadMediaModal
          museumId={museumId}
          initialEntityId={mediaEntityId}
          store={adminStore}
          onClose={() => setModalType(null)}
          onUploaded={() => {
            setModalType(null)
            showNotice("Đã thêm tệp.")
          }}
        />
      )}

      {modalType === "asset-detail" && selectedAsset && (
        <AssetDetailModal
          museumId={museumId}
          asset={selectedAsset}
          store={adminStore}
          onClose={() => {
            setModalType(null)
            setSelectedAsset(null)
          }}
          onUpdated={() => {
            setModalType(null)
            setSelectedAsset(null)
            showNotice("Đã lưu tệp.")
          }}
          onDeleted={() => {
            setModalType(null)
            setSelectedAsset(null)
            showNotice("Đã xóa tệp.")
          }}
        />
      )}
    </div>
  )
}
