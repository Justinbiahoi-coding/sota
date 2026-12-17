"use client"

import { ContentState } from "@/components/site/content-state"
import { DeviceDemoHistory } from "@/components/site/device-demo-history"
import { EntryQr } from "@/components/site/entry-qr"
import { ConfirmDialog, GalleryDialog } from "@/components/site/gallery-dialog"
import { GalleryMasthead } from "@/components/site/gallery-masthead"
import {
  canCancelOrder,
  canCancelTicket,
  ticketStatusBadgeClass,
  translateCancelError,
} from "@/lib/account-utils"
import { api } from "@/lib/api/client"
import { formatPrice } from "@/lib/mock-data"
import { formatVndOrPrice } from "@/lib/shop-price"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { ArrowRight, KeyRound, LogOut, ReceiptText, TicketCheck, UserRound } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState } from "react"

type Ticket = {
  id?: string
  code: string | null
  invoice?: string
  museum: string
  date: string
  time: string
  adults?: number
  children: number
  total: number
  status?: string
  demo?: boolean
}

type Order = {
  id: string
  invoice?: string
  status?: string
  items: { productId?: string; name: string; qty: number; price: number; image: string }[]
  shippingFee?: number
  total: number
  name: string
  address: string
  createdAt: string
  demo?: boolean
  sandbox?: boolean
}

const DB_MUSEUM_VI_NAMES: Record<string, string> = {
  "national-museum-of-natural-history": "Bảo tàng Lịch sử Tự nhiên",
  "national-air-and-space-museum": "Bảo tàng Hàng không và Vũ trụ",
  "national-museum-of-american-history": "Bảo tàng Lịch sử Hoa Kỳ",
  "national-portrait-gallery": "Phòng tranh Chân dung Quốc gia",
  "hirshhorn-museum-and-sculpture-garden": "Bảo tàng và Vườn điêu khắc Hirshhorn",
  "national-museum-of-asian-art": "Bảo tàng Nghệ thuật Châu Á",
}

const TICKET_STATUS_LABEL: Record<string, string> = {
  confirmed: "Đã xác nhận",
  used: "Đã soát vé",
  pending: "Chờ thanh toán",
  cancelled: "Đã hủy",
}

const ORDER_STATUS_LABEL: Record<string, string> = {
  confirmed: "Đã xác nhận",
  shipped: "Đang giao hàng",
  completed: "Hoàn tất",
  pending: "Chờ thanh toán",
  cancelled: "Đã hủy",
}

export default function TaiKhoanPage() {
  return (
    <Suspense fallback={<AccountLoading />}>
      <AccountContent />
      <DeviceDemoHistory />
    </Suspense>
  )
}

function AccountLoading() {
  return (
    <div className="gallery-page">
      <GalleryMasthead title="Tài khoản" />
      <div className="gallery-wrap py-8">
        <ContentState state="loading" title="Đang tải hồ sơ…" />
      </div>
    </div>
  )
}

function AccountContent() {
  const router = useRouter()
  const params = useSearchParams()
  const selectedTab = params.get("tab")
  const tab = selectedTab === "orders" || selectedTab === "profile" ? selectedTab : "tickets"
  const ticketDialog = useRef<HTMLDialogElement>(null)
  const [orderDetails, setOrderDetails] = useState<Record<string, "loading" | "loaded" | "error">>(
    {}
  )
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [qrTicket, setQrTicket] = useState<Ticket | null>(null)

  const [authChecked, setAuthChecked] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState("Khách Sota")
  const [userEmail, setUserEmail] = useState("")
  const [userPhone, setUserPhone] = useState("")
  const [roleLabel, setRoleLabel] = useState("Hội viên Sota")
  const [isAdmin, setIsAdmin] = useState(false)
  const [logoutError, setLogoutError] = useState("")

  const [ticketsFailed, setTicketsFailed] = useState(false)
  const [ordersFailed, setOrdersFailed] = useState(false)
  const [accountFailed, setAccountFailed] = useState(false)
  const [reload, setReload] = useState(0)
  const orderDialog = useRef<HTMLDialogElement>(null)
  const cancelDialog = useRef<HTMLDialogElement>(null)
  const profileDialog = useRef<HTMLDialogElement>(null)
  const passwordDialog = useRef<HTMLDialogElement>(null)
  const [openedOrderId, setOpenedOrderId] = useState<string>()
  const openedOrder = orders.find(({ id }) => id === openedOrderId)
  const [pendingCancel, setPendingCancel] = useState<{
    kind: "ticket" | "order"
    id: string
    label: string
  } | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [cancelError, setCancelError] = useState("")

  function reloadAccount() {
    setAuthChecked(false)
    setAccountFailed(false)
    setTicketsFailed(false)
    setOrdersFailed(false)
    setCancelError("")
    setReload((value) => value + 1)
  }

  // Profile & password edit state (UC09, UC25)
  const [displayNameInput, setDisplayNameInput] = useState("")
  const [phoneInput, setPhoneInput] = useState("")
  const [profileMsg, setProfileMsg] = useState("")
  const [profileFailed, setProfileFailed] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)

  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [pwMsg, setPwMsg] = useState("")
  const [pwFailed, setPwFailed] = useState(false)
  const [pwSaving, setPwSaving] = useState(false)

  useEffect(() => {
    let active = true

    async function loadBackendData() {
      try {
        const supabase = createClient()
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser()
        if (error && error.name !== "AuthSessionMissingError") throw error
        if (!active) return

        if (!user) {
          const localName =
            process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
              ? null
              : localStorage.getItem("sota_user_name")
          if (localName) {
            setIsLoggedIn(true)
            setUserName(localName)
            setDisplayNameInput(localName)
            setTickets([])
            setOrders([])
          } else {
            setIsLoggedIn(false)
          }
          setAuthChecked(true)
          return
        }

        setIsLoggedIn(true)
        setUserEmail(user.email ?? "")
        const fallbackName =
          user.user_metadata?.display_name || user.email?.split("@")[0] || "Hội viên Sota"
        setUserName(fallbackName)
        setDisplayNameInput(fallbackName)
        localStorage.setItem("sota_user_name", fallbackName)

        // 1. Lấy hồ sơ & vai trò từ Express /me
        try {
          const meRes = await api.me.get()
          if (active && meRes?.data) {
            const name = meRes.data.display_name || fallbackName
            setUserName(name)
            setDisplayNameInput(name)
            setUserPhone(meRes.data.phone ?? "")
            setPhoneInput(meRes.data.phone ?? "")
            localStorage.setItem("sota_user_name", name)

            if (meRes.data.roles?.includes("super_admin")) {
              setIsAdmin(true)
              setRoleLabel("Quản trị hệ thống")
            } else if (meRes.data.roles?.includes("admin_user")) {
              setIsAdmin(true)
              setRoleLabel("Quản trị viên bảo tàng")
            } else {
              setRoleLabel("Hội viên Sota")
            }
          }
        } catch {}

        // 2. Lấy danh sách bảo tàng để ánh xạ tên
        const museumMap = new Map<string, string>()
        try {
          const mRes = await api.museums.list({ limit: 20 })
          for (const m of mRes?.data ?? []) {
            museumMap.set(m.id, DB_MUSEUM_VI_NAMES[m.slug] ?? m.name)
          }
        } catch {}

        // 3. Lấy danh sách vé đã đặt từ Backend API
        try {
          const ticketRes = await api.ticketOrders.list({ limit: 50 })
          const serverTickets: Ticket[] = (ticketRes?.data ?? []).map((t) => ({
            id: t.id,
            code: t.entry_code,
            invoice: t.invoice?.invoice_number,
            museum: museumMap.get(t.museum_id) ?? "Bảo tàng Smithsonian",
            date: t.visit_date,
            time: t.time_slot,
            adults: t.items?.reduce((s, it) => s + it.quantity, 0),
            children: 0,
            total: Number.parseFloat(t.total_amount || "0"),
            status: t.status,
          }))
          if (active) setTickets(serverTickets)
        } catch {
          if (active) setTicketsFailed(true)
        }

        try {
          const shopRes = await api.shopOrders.list({ limit: 50 })
          const serverOrders: Order[] = shopRes.data.map((order) => ({
            id: order.id,
            status: order.status,
            sandbox: order.payment_method === "vnpay_sandbox",
            items: [],
            shippingFee: order.shipping_fee ? Number(order.shipping_fee) : undefined,
            total: Number(order.total_amount),
            name: order.shipping_name,
            address: order.shipping_address,
            createdAt: order.created_at,
          }))
          if (active) setOrders(serverOrders)
        } catch {
          if (active) setOrdersFailed(true)
        }
      } catch {
        if (active) setAccountFailed(true)
      } finally {
        if (active) setAuthChecked(true)
      }
    }

    void loadBackendData()
    return () => {
      active = false
    }
  }, [reload])

  async function handleLogout() {
    setLogoutError("")
    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const { error } = await createClient().auth.signOut()
        if (error) throw error
      }
      localStorage.removeItem("sota_user_name")
      router.push("/dang-nhap")
      router.refresh()
    } catch {
      setLogoutError("Chưa thể đăng xuất. Vui lòng thử lại.")
    }
  }

  async function loadOrderDetails(order: Order) {
    if (
      order.demo ||
      !/^[0-9a-f-]{36}$/i.test(order.id) ||
      ["loading", "loaded"].includes(orderDetails[order.id])
    )
      return
    setOrderDetails((current) => ({ ...current, [order.id]: "loading" }))
    try {
      const { data } = await api.shopOrders.get(order.id)
      setOrders((current) =>
        current.map((item) =>
          item.id === order.id
            ? {
                ...item,
                invoice: data.invoice?.invoice_number,
                shippingFee: data.order?.shipping_fee
                  ? Number(data.order.shipping_fee)
                  : item.shippingFee,
                items: data.items.map((line) => ({
                  productId: line.product_id,
                  name: line.product_name,
                  qty: line.quantity,
                  price: Number(line.unit_price),
                  image: "",
                })),
              }
            : item
        )
      )
      setOrderDetails((current) => ({ ...current, [order.id]: "loaded" }))
    } catch {
      setOrderDetails((current) => ({ ...current, [order.id]: "error" }))
    }
  }

  async function confirmCancel() {
    if (!pendingCancel || cancellingId) return
    const { kind, id } = pendingCancel
    setCancellingId(id)
    setCancelError("")
    try {
      if (kind === "ticket") {
        await api.ticketOrders.cancel(id)
        setTickets((prev) => prev.map((tk) => (tk.id === id ? { ...tk, status: "cancelled" } : tk)))
      } else {
        await api.shopOrders.cancel(id)
        setOrders((prev) =>
          prev.map((ord) => (ord.id === id ? { ...ord, status: "cancelled" } : ord))
        )
      }
      setPendingCancel(null)
    } catch (error) {
      setCancelError(translateCancelError(error, kind))
    } finally {
      setCancellingId(null)
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    if (profileSaving) return
    setProfileFailed(false)
    setProfileSaving(true)
    setProfileMsg("")
    try {
      const res = await api.me.update({
        display_name: displayNameInput.trim(),
        phone: phoneInput.trim() || undefined,
      })
      const updatedName = res?.data?.display_name || displayNameInput.trim()
      setUserName(updatedName)
      setUserPhone(res?.data?.phone ?? phoneInput.trim())
      localStorage.setItem("sota_user_name", updatedName)
      setProfileMsg("Đã cập nhật thông tin hồ sơ.")
    } catch (err) {
      setProfileFailed(true)
      setProfileMsg(err instanceof Error ? err.message : "Không cập nhật được hồ sơ.")
    } finally {
      setProfileSaving(false)
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    if (pwSaving) return
    if (newPassword.length < 8) {
      setPwFailed(true)
      setPwMsg("Mật khẩu mới phải có ít nhất 8 ký tự.")
      return
    }
    if (newPassword !== confirmPassword) {
      setPwFailed(true)
      setPwMsg("Hai mật khẩu chưa khớp nhau.")
      return
    }
    setPwFailed(false)
    setPwSaving(true)
    setPwMsg("")
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      setNewPassword("")
      setConfirmPassword("")
      setPwMsg("Đã đổi mật khẩu thành công.")
    } catch (err) {
      setPwFailed(true)
      setPwMsg(err instanceof Error ? err.message : "Không thể đổi mật khẩu.")
    } finally {
      setPwSaving(false)
    }
  }

  if (!authChecked) return <AccountLoading />
  if (accountFailed)
    return (
      <div className="gallery-page sota-workspace">
        <GalleryMasthead title="Tài khoản" />
        <div className="gallery-wrap py-8">
          <ContentState
            state="error"
            title="Chưa tải được tài khoản"
            action={
              <button
                type="button"
                className="gallery-action gallery-action-muted"
                onClick={reloadAccount}
              >
                Thử lại
              </button>
            }
          />
        </div>
      </div>
    )

  if (!isLoggedIn) {
    return (
      <div className="gallery-page sota-visitor-account" style={{ minHeight: 0 }}>
        <header className="sota-visitor-cover">
          <div className="gallery-wrap sota-visitor-cover__spread">
            <div className="sota-visitor-cover__copy gallery-enter" data-enter>
              <h1 className="gallery-title">
                Hồ sơ <em>tham quan</em>
              </h1>
              <p className="gallery-lead">
                Xem vé vào cửa, theo dõi đơn lưu niệm và quản lý thông tin cá nhân.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/dang-nhap" className="gallery-action">
                  Đăng nhập <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/dang-ky" className="sota-link">
                  Tạo tài khoản
                </Link>
              </div>
            </div>
            <figure className="sota-visitor-cover__figure">
              <div>
                <Image
                  src="/museum-photos/portrait.webp"
                  alt="Mái kính của sân trong Kogod"
                  fill
                  sizes="(min-width: 768px) 47vw, 92vw"
                  preload
                />
              </div>
              <figcaption>Sân trong Kogod · Phòng tranh Chân dung Quốc gia</figcaption>
            </figure>
          </div>
        </header>
      </div>
    )
  }

  return (
    <div className="gallery-page sota-workspace sota-visitor-account">
      <GalleryMasthead
        label={roleLabel}
        title={
          <>
            Hồ sơ <em>tham quan</em>
          </>
        }
      >
        <p className="gallery-lead break-words">
          {[userName, userEmail, userPhone].filter(Boolean).join(" · ")}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Link href="/admin" className="gallery-action">
              Bảng điều khiển quản trị
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="gallery-action gallery-action-muted"
          >
            <LogOut className="size-4" /> Đăng xuất
          </button>
        </div>
        {logoutError && (
          <p role="alert" className="sota-visitor-alert mt-3 text-sm">
            {logoutError}
          </p>
        )}
      </GalleryMasthead>
      <div className="gallery-wrap grid items-start gap-7 py-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 lg:py-10">
        <nav aria-label="Tài khoản" className="sota-account-nav lg:sticky lg:top-24">
          {(
            [
              { key: "tickets", label: "Vé tham quan", count: tickets.length, icon: TicketCheck },
              { key: "orders", label: "Đơn hàng", count: orders.length, icon: ReceiptText },
              { key: "profile", label: "Hồ sơ & bảo mật", icon: UserRound },
            ] as const
          ).map(({ key, label, icon: Icon, ...meta }) => (
            <Link
              key={key}
              href={"/tai-khoan?tab=" + key}
              scroll={false}
              aria-current={tab === key ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2.5 rounded-[2px] px-3 text-sm font-semibold transition-colors",
                tab === key ? "text-black" : "text-[#525252]"
              )}
            >
              <Icon className="size-4 shrink-0" /> {label}
              {"count" in meta && (
                <span className="ml-auto font-mono text-xs tabular-nums">{meta.count}</span>
              )}
            </Link>
          ))}
        </nav>
        <section key={tab} className="sota-visitor-section" aria-labelledby="account-section">
          <h2 id="account-section" className="mb-5 font-heading text-4xl font-semibold text-black">
            {tab === "tickets"
              ? "Vé tham quan"
              : tab === "orders"
                ? "Đơn lưu niệm thử nghiệm"
                : "Hồ sơ & bảo mật"}
          </h2>

          {/* Tickets tab */}
          {tab === "tickets" && (
            <div>
              {cancelError && (
                <p
                  role="alert"
                  className="mb-4 border-l-2 border-[#c81e1e] bg-rose-50 p-3 text-sm text-rose-900"
                >
                  {cancelError}
                </p>
              )}
              {ticketsFailed ? (
                <ContentState
                  state="error"
                  title="Chưa tải được danh sách vé"
                  action={
                    <button
                      type="button"
                      className="gallery-action gallery-action-muted"
                      onClick={reloadAccount}
                    >
                      Tải lại vé
                    </button>
                  }
                />
              ) : tickets.length === 0 ? (
                <ContentState
                  state="empty"
                  title="Bạn chưa có vé tham quan"
                  action={
                    <Link href="/dat-ve" className="gallery-action">
                      Đặt vé tham quan
                    </Link>
                  }
                />
              ) : (
                <ul className="space-y-4">
                  {tickets.map((tk) => (
                    <li key={tk.id ?? tk.code}>
                      <div className="gallery-sheet flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:border-black">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <p className="font-heading text-xl font-semibold text-black">
                              {tk.museum}
                            </p>
                            {tk.status && (
                              <span
                                className={cn(
                                  "border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider",
                                  ticketStatusBadgeClass(tk.status)
                                )}
                              >
                                {TICKET_STATUS_LABEL[tk.status] ?? tk.status}
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 font-mono text-xs text-stone-600">
                            {tk.date} · {tk.time}
                          </p>
                          <p className="mt-1.5 text-sm text-stone-700">
                            {tk.adults
                              ? `${tk.adults} khách${tk.children ? ` (gồm ${tk.children} trẻ em)` : ""} · `
                              : ""}
                            <span className="font-semibold text-black">
                              {tk.demo
                                ? formatPrice(tk.total)
                                : tk.id
                                  ? new Intl.NumberFormat("vi-VN", {
                                      style: "currency",
                                      currency: "VND",
                                    }).format(tk.total)
                                  : formatVndOrPrice(tk.total)}
                            </span>
                          </p>
                          <p className="mt-1.5 font-mono text-xs font-bold tracking-widest text-black">
                            {tk.code}{" "}
                            {tk.invoice && (
                              <span className="font-normal text-stone-500">· {tk.invoice}</span>
                            )}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {tk.code && tk.status !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() => {
                                setQrTicket(tk)
                                ticketDialog.current?.showModal()
                              }}
                              className="gallery-action gallery-action-muted"
                              aria-haspopup="dialog"
                            >
                              <TicketCheck className="size-4 text-black" />
                              Xem mã QR
                            </button>
                          )}
                          {canCancelTicket(tk) && tk.id && (
                            <button
                              type="button"
                              disabled={cancellingId === tk.id}
                              onClick={() => {
                                setCancelError("")
                                setPendingCancel({
                                  kind: "ticket",
                                  id: tk.id!,
                                  label: `${tk.museum} (${tk.date} · ${tk.time})`,
                                })
                                cancelDialog.current?.showModal()
                              }}
                              className="gallery-action gallery-action-muted text-[#9f1239] disabled:opacity-60"
                              aria-label={"Hủy vé " + tk.museum}
                              aria-haspopup="dialog"
                            >
                              {cancellingId === tk.id ? "Đang hủy…" : "Hủy vé"}
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Orders tab */}
          {tab === "orders" && (
            <div>
              {cancelError && (
                <p
                  role="alert"
                  className="mb-4 border-l-2 border-[#c81e1e] bg-rose-50 p-3 text-sm text-rose-900"
                >
                  {cancelError}
                </p>
              )}
              {ordersFailed ? (
                <ContentState
                  state="error"
                  title="Chưa tải được đơn hàng"
                  action={
                    <button
                      type="button"
                      className="gallery-action gallery-action-muted"
                      onClick={reloadAccount}
                    >
                      Tải lại đơn hàng
                    </button>
                  }
                />
              ) : orders.length === 0 ? (
                <ContentState
                  state="empty"
                  title="Bạn chưa có đơn hàng"
                  action={
                    <Link href="/cua-hang" className="gallery-action">
                      Ghé cửa hàng
                    </Link>
                  }
                />
              ) : (
                <ul className="divide-y divide-[#e2e2df] border-y border-[#e2e2df]">
                  {orders.map((ord) => (
                    <li
                      key={ord.id}
                      className="grid items-center gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
                    >
                      <div className="min-w-0">
                        <p className="break-words font-mono text-sm font-semibold">
                          {ord.invoice || ord.id}
                        </p>
                        <p className="mt-1 text-sm text-[#525252]">
                          {new Date(ord.createdAt).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                      <div className="sm:text-right">
                        <p className="font-semibold tabular-nums">
                          {ord.demo
                            ? formatPrice(ord.total)
                            : new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(ord.total)}
                        </p>
                        <p className="text-sm text-[#525252]">
                          {ord.demo
                            ? "Đã xác nhận đơn thử nghiệm"
                            : (ORDER_STATUS_LABEL[ord.status ?? ""] ?? ord.status)}
                        </p>
                        {ord.sandbox && (
                          <Link
                            href={`/gio-hang/ket-qua-vnpay?order=${encodeURIComponent(ord.id)}`}
                            className="sota-link text-sm"
                          >
                            Xem trạng thái VNPay Sandbox
                          </Link>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          className="gallery-action gallery-action-muted"
                          aria-haspopup="dialog"
                          onClick={() => {
                            setOpenedOrderId(ord.id)
                            void loadOrderDetails(ord)
                            orderDialog.current?.showModal()
                          }}
                        >
                          Xem chi tiết
                        </button>
                        {canCancelOrder(ord) && (
                          <button
                            type="button"
                            disabled={cancellingId === ord.id}
                            onClick={() => {
                              setCancelError("")
                              setPendingCancel({
                                kind: "order",
                                id: ord.id,
                                label: `đơn hàng ${ord.invoice || ord.id}`,
                              })
                              cancelDialog.current?.showModal()
                            }}
                            className="gallery-action gallery-action-muted text-[#9f1239] disabled:opacity-60"
                            aria-label={"Hủy đơn " + (ord.invoice || ord.id)}
                            aria-haspopup="dialog"
                          >
                            {cancellingId === ord.id ? "Đang hủy…" : "Hủy đơn"}
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === "profile" && (
            <div className="divide-y divide-[#e2e2df] border-y border-[#e2e2df]">
              <section className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <h3 className="font-heading text-2xl font-semibold">Thông tin cá nhân</h3>
                  <p className="mt-1 text-[#525252]">
                    {userName}
                    {userPhone && " · " + userPhone}
                  </p>
                </div>
                <button
                  type="button"
                  className="gallery-action gallery-action-muted"
                  aria-haspopup="dialog"
                  onClick={() => {
                    setDisplayNameInput(userName)
                    setPhoneInput(userPhone)
                    setProfileMsg("")
                    profileDialog.current?.showModal()
                  }}
                >
                  Sửa hồ sơ
                </button>
              </section>
              <section className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <h3 className="flex items-center gap-2 font-heading text-2xl font-semibold">
                    <KeyRound className="size-4" aria-hidden="true" /> Mật khẩu
                  </h3>
                  <p className="mt-1 text-[#525252]">Dùng ít nhất 8 ký tự cho mật khẩu mới.</p>
                </div>
                <button
                  type="button"
                  className="gallery-action gallery-action-muted"
                  aria-haspopup="dialog"
                  onClick={() => {
                    setPwMsg("")
                    passwordDialog.current?.showModal()
                  }}
                >
                  Đổi mật khẩu
                </button>
              </section>
              <GalleryDialog dialogRef={profileDialog} title="Sửa hồ sơ" drawer>
                <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                  <label className="block text-xs text-stone-700">
                    <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-black">
                      Họ và tên hiển thị
                    </span>
                    <input
                      type="text"
                      required
                      value={displayNameInput}
                      onChange={(e) => setDisplayNameInput(e.target.value)}
                      className="gallery-control w-full px-3.5 py-2.5 text-base"
                    />
                  </label>
                  <label className="block text-xs text-stone-700">
                    <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-black">
                      Số điện thoại
                    </span>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="0901 234 567"
                      className="gallery-control w-full px-3.5 py-2.5 text-base"
                    />
                  </label>
                  {profileMsg && (
                    <ContentState state={profileFailed ? "error" : "success"} title={profileMsg} />
                  )}
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="gallery-action disabled:opacity-60"
                  >
                    {profileSaving ? "Đang lưu…" : "Lưu thay đổi"}
                  </button>
                </form>
              </GalleryDialog>
              <GalleryDialog
                dialogRef={passwordDialog}
                title="Đổi mật khẩu"
                drawer
                onClose={() => {
                  setNewPassword("")
                  setConfirmPassword("")
                  setPwMsg("")
                }}
              >
                <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                  <label className="block text-xs text-stone-700">
                    <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-black">
                      Mật khẩu mới
                    </span>
                    <input
                      type="password"
                      minLength={8}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="gallery-control w-full px-3.5 py-2.5 text-base"
                    />
                  </label>
                  <label className="block text-xs text-stone-700">
                    <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-black">
                      Nhập lại mật khẩu mới
                    </span>
                    <input
                      type="password"
                      minLength={8}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="gallery-control w-full px-3.5 py-2.5 text-base"
                    />
                  </label>
                  {pwMsg && <ContentState state={pwFailed ? "error" : "success"} title={pwMsg} />}
                  <button
                    type="submit"
                    disabled={pwSaving}
                    className="gallery-action disabled:opacity-60"
                  >
                    {pwSaving ? "Đang cập nhật…" : "Cập nhật mật khẩu"}
                  </button>
                </form>
              </GalleryDialog>
            </div>
          )}
        </section>
      </div>
      <GalleryDialog
        dialogRef={ticketDialog}
        title="Mã vé tham quan"
        drawer
        onClose={() => setQrTicket(null)}
      >
        {qrTicket?.code && (
          <div className="pt-5">
            <h3 className="font-heading text-3xl">{qrTicket.museum}</h3>
            <p className="mt-1 text-[#525252]">
              {qrTicket.date} · {qrTicket.time}
            </p>
            <div className="my-5 w-fit border border-[#e2e2df] bg-white p-3">
              <EntryQr value={qrTicket.code} />
            </div>
            <p className="sota-meta">Mã vào cổng</p>
            <p className="mt-2 break-all font-mono text-xl font-bold">{qrTicket.code}</p>
          </div>
        )}
      </GalleryDialog>
      <GalleryDialog
        dialogRef={orderDialog}
        title="Chi tiết đơn hàng"
        drawer
        onClose={() => setOpenedOrderId(undefined)}
      >
        {openedOrder && (
          <div className="space-y-4 pt-5">
            <p className="break-all font-mono text-sm">{openedOrder.invoice || openedOrder.id}</p>
            <p className="text-sm text-[#525252]">
              {openedOrder.sandbox
                ? "Đơn thanh toán qua cổng VNPay Sandbox."
                : "Đơn thử nghiệm. Không thu tiền hoặc giao hàng."}
            </p>
            {orderDetails[openedOrder.id] === "loading" && (
              <ContentState state="loading" title="Đang tải vật phẩm…" />
            )}
            {orderDetails[openedOrder.id] === "error" && (
              <ContentState
                state="error"
                title="Chưa tải được vật phẩm"
                action={
                  <button
                    type="button"
                    className="gallery-action gallery-action-muted"
                    onClick={() => loadOrderDetails(openedOrder)}
                  >
                    Thử lại
                  </button>
                }
              />
            )}
            <ul className="divide-y divide-[#e2e2df]">
              {openedOrder.items.map((item, index) => (
                <li
                  key={item.productId ?? index}
                  className="flex items-start justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-black">{item.name}</p>
                    {item.price > 0 && (
                      <p className="mt-0.5 text-xs text-[#525252]">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(item.price)}{" "}
                        × {item.qty}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-mono tabular-nums font-semibold">
                    {item.price > 0
                      ? new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(item.price * item.qty)
                      : `× ${item.qty}`}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-[#e2e2df] pt-3 text-sm">
              {typeof openedOrder.shippingFee === "number" && openedOrder.shippingFee > 0 && (
                <div className="flex justify-between gap-3 text-[#525252]">
                  <dt>Phí vận chuyển</dt>
                  <dd className="font-mono tabular-nums">
                    {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
                      openedOrder.shippingFee
                    )}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-3 font-semibold text-black">
                <dt>Tổng cộng</dt>
                <dd className="font-mono tabular-nums">
                  {openedOrder.demo
                    ? formatPrice(openedOrder.total)
                    : new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
                        openedOrder.total
                      )}
                </dd>
              </div>
            </dl>
            <p className="text-sm text-[#525252]">
              Người nhận · {openedOrder.name} · {openedOrder.address}
            </p>
          </div>
        )}
      </GalleryDialog>
      <ConfirmDialog
        dialogRef={cancelDialog}
        title={
          pendingCancel?.kind === "ticket" ? "Xác nhận hủy vé tham quan?" : "Xác nhận hủy đơn hàng?"
        }
        confirmLabel={pendingCancel?.kind === "ticket" ? "Hủy vé" : "Hủy đơn"}
        onClose={() => setPendingCancel(null)}
        onConfirm={() => {
          void confirmCancel()
        }}
      >
        {pendingCancel
          ? `Bạn sắp hủy ${pendingCancel.label}. Thao tác này không thể hoàn tác.`
          : ""}
      </ConfirmDialog>
    </div>
  )
}
