"use client"

import Link from "next/link"
import { useState } from "react"
import type { AdminBackendStore } from "./admin-api"
import { StatusPill } from "./components/admin-badges"

export function AdminAccess({ store }: { store: AdminBackendStore }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [showCreateMuseum, setShowCreateMuseum] = useState(false)

  const configured = Boolean(
    process.env.NEXT_PUBLIC_API_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  const museums = store.museums()
  const isSelectingMuseum = Boolean(store.profile && museums.length > 1 && !store.selectedMuseum)
  const hasLoadError = Boolean(
    store.hasSession &&
      store.error &&
      store.role !== "normal_user" &&
      (!store.profile || !store.museumsLoaded)
  )

  return (
    <div className="p-4 text-[#202d2a] sm:p-6">
      <div className="mx-auto max-w-2xl space-y-5 border border-[#d6ddd3] bg-white p-5 sm:p-8 rounded-[6px]">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#53685f]">
            Cổng quản trị SOTA
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-normal">
            {isSelectingMuseum ? "Chọn bảo tàng quản lý" : "Quản trị SOTA"}
          </h1>
          <p className="text-sm text-[#53685f]">
            {isSelectingMuseum
              ? "Tài khoản của bạn quản lý nhiều bảo tàng. Chọn một bảo tàng để mở bảng điều khiển."
              : "Đăng nhập bằng tài khoản đã được cấp quyền quản trị. Hệ thống xác định vai trò và phạm vi quản lý sau khi đăng nhập."}
          </p>
        </div>

        {!configured && (
          <p
            role="alert"
            className="rounded border border-[#fecaca] bg-[#fef2f2] p-3 text-xs text-[#991b1b]"
          >
            Cần cấu hình địa chỉ Express và Supabase để đăng nhập quản trị.
          </p>
        )}

        {(store.error || error) && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#fecaca] bg-[#fef2f2] p-3 text-sm text-[#991b1b]"
          >
            <span>{error || store.error}</span>
            {hasLoadError && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  setError("")
                  try {
                    await store.initialize()
                  } finally {
                    setBusy(false)
                  }
                }}
                className="cursor-pointer rounded border border-[#fca5a5] bg-white px-3 py-1 text-xs font-semibold text-[#991b1b] hover:bg-[#fee2e2]"
              >
                Thử lại
              </button>
            )}
          </div>
        )}

        {!store.hasSession ? (
          <>
            <dl className="grid gap-3 rounded border border-[#e5ebe3] bg-[#f7f6ef] p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold">Quản trị bảo tàng (admin user)</dt>
                <dd className="mt-1 text-xs text-[#53685f]">
                  Quản lý nội dung, vé, sản phẩm, đơn hàng và media tại các bảo tàng được phân công.
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Quản trị hệ thống (super admin)</dt>
                <dd className="mt-1 text-xs text-[#53685f]">
                  Quản lý dữ liệu của tất cả bảo tàng và tạo bảo tàng mới.
                </dd>
              </div>
            </dl>

            <form
              className="grid gap-4"
              onSubmit={async (event) => {
                event.preventDefault()
                if (busy || !configured) return
                const form = new FormData(event.currentTarget)
                setBusy(true)
                setError("")
                try {
                  await store.signIn(String(form.get("email")), String(form.get("password")))
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Đăng nhập thất bại.")
                } finally {
                  setBusy(false)
                }
              }}
            >
              <label className="grid gap-1 text-sm font-semibold">
                Email
                <input
                  className="w-full rounded border border-[#a8b6aa] p-2.5 text-sm font-normal"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                Mật khẩu
                <input
                  className="w-full rounded border border-[#a8b6aa] p-2.5 text-sm font-normal"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </label>
              <button
                disabled={busy || !configured}
                className="cursor-pointer rounded bg-[#184c40] p-3 text-sm font-semibold text-white hover:bg-[#143e34] disabled:opacity-50"
                type="submit"
              >
                {busy ? "Đang đăng nhập…" : "Đăng nhập quản trị"}
              </button>
            </form>
          </>
        ) : hasLoadError ? (
          <div className="rounded border border-[#e5ebe3] bg-[#f7f6ef] p-4 text-sm text-[#53685f]">
            <p>
              Phiên đăng nhập của bạn vẫn được giữ. Nhấn <strong>Thử lại</strong> để tải lại quyền
              và danh sách bảo tàng.
            </p>
          </div>
        ) : store.profile && store.role === "normal_user" ? (
          <div className="space-y-3 rounded border border-[#f6ead0] bg-[#fffdf7] p-4 text-sm">
            <p className="font-semibold text-[#694a10]">Tài khoản thiếu quyền quản trị</p>
            <p className="text-[#53685f]">
              Tài khoản <strong>{store.profile.display_name || store.profile.id}</strong> hiện có
              vai trò khách tham quan và chưa được cấp quyền quản trị hệ thống hoặc quản trị bảo
              tàng.
            </p>
          </div>
        ) : store.profile && store.role === "admin_user" && museums.length === 0 ? (
          <div className="space-y-3 rounded border border-[#f6ead0] bg-[#fffdf7] p-4 text-sm">
            <p className="font-semibold text-[#694a10]">Admin chưa được phân công bảo tàng</p>
            <p className="text-[#53685f]">
              Tài khoản chưa được phân công bảo tàng với quyền đang hoạt động. Liên hệ quản trị hệ
              thống để được cấp quyền.
            </p>
          </div>
        ) : store.profile && store.role === "super_admin" && museums.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-[#53685f]">
              Hệ thống chưa có bảo tàng. Bạn có thể tạo bảo tàng đầu tiên.
            </p>
            <form
              className="grid gap-3"
              onSubmit={async (event) => {
                event.preventDefault()
                if (busy) return
                const form = new FormData(event.currentTarget)
                setBusy(true)
                setError("")
                try {
                  await store.save("", "museum", "", String(form.get("name")), "draft", {
                    slug: String(form.get("slug")),
                  })
                  await store.initialize({ preserveSelected: true })
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Không tạo được bảo tàng.")
                } finally {
                  setBusy(false)
                }
              }}
            >
              <h2 className="font-semibold text-base">Tạo bảo tàng đầu tiên</h2>
              <label className="grid gap-1 text-sm font-semibold">
                Tên
                <input
                  className="w-full rounded border border-[#a8b6aa] p-2 font-normal"
                  name="name"
                  required
                  maxLength={160}
                />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                Slug
                <input
                  className="w-full rounded border border-[#a8b6aa] p-2 font-mono text-sm font-normal"
                  name="slug"
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="cursor-pointer rounded bg-[#184c40] p-3 text-sm font-semibold text-white hover:bg-[#143e34] disabled:opacity-50"
              >
                {busy ? "Đang lưu…" : "Tạo bảo tàng"}
              </button>
            </form>
          </div>
        ) : isSelectingMuseum ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#53685f]">
              <span>
                Đang đăng nhập:{" "}
                <strong className="text-[#202d2a]">
                  {store.profile?.display_name || "Quản trị viên"}
                </strong>{" "}
                · {store.role === "super_admin" ? "Super Admin" : "Admin Bảo tàng"}
              </span>
              <span>{museums.length} bảo tàng khả dụng</span>
            </div>

            <div className="grid gap-3">
              {museums.map((museum) => (
                <div
                  key={museum.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#d6ddd3] bg-[#fcfbf9] p-4"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-xl font-normal text-[#202d2a]">
                        {museum.name}
                      </h2>
                      <StatusPill status={museum.status} />
                    </div>
                    <p className="text-xs text-[#53685f]">
                      {[museum.fields.city || "Việt Nam", museum.fields.address]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => store.selectMuseum(museum.id)}
                    className="cursor-pointer rounded bg-[#184c40] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143e34]"
                  >
                    Chọn bảo tàng →
                  </button>
                </div>
              ))}
            </div>

            {store.role === "super_admin" && (
              <div className="border-t border-[#e5ebe3] pt-3">
                {!showCreateMuseum ? (
                  <button
                    type="button"
                    onClick={() => setShowCreateMuseum(true)}
                    className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3.5 py-2 text-xs font-semibold text-[#184c40] hover:bg-[#edf2eb]"
                  >
                    + Tạo bảo tàng mới
                  </button>
                ) : (
                  <form
                    className="grid gap-3 rounded border border-[#d6ddd3] bg-[#f7f6ef] p-4"
                    onSubmit={async (event) => {
                      event.preventDefault()
                      if (busy) return
                      const form = new FormData(event.currentTarget)
                      setBusy(true)
                      setError("")
                      try {
                        const created = await store.save(
                          "",
                          "museum",
                          "",
                          String(form.get("name")),
                          "draft",
                          {
                            slug: String(form.get("slug")),
                          }
                        )
                        store.selectMuseum(created.id)
                      } catch (err) {
                        setError(err instanceof Error ? err.message : "Không tạo được bảo tàng.")
                      } finally {
                        setBusy(false)
                      }
                    }}
                  >
                    <h3 className="font-semibold text-sm">Tạo bảo tàng mới</h3>
                    <label className="grid gap-1 text-xs font-semibold">
                      Tên
                      <input
                        className="w-full rounded border border-[#a8b6aa] bg-white p-2 text-sm font-normal"
                        name="name"
                        required
                        maxLength={160}
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">
                      Slug
                      <input
                        className="w-full rounded border border-[#a8b6aa] bg-white p-2 font-mono text-sm font-normal"
                        name="slug"
                        required
                        pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      />
                    </label>
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowCreateMuseum(false)}
                        className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 text-xs font-semibold text-[#53685f]"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={busy}
                        className="cursor-pointer rounded bg-[#184c40] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#143e34] disabled:opacity-50"
                      >
                        {busy ? "Đang lưu…" : "Tạo bảo tàng"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 border-t border-[#e5ebe3] pt-3 text-xs font-semibold">
          {store.hasSession && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  setError("")
                  try {
                    await store.initialize()
                  } finally {
                    setBusy(false)
                  }
                }}
                className="cursor-pointer rounded border border-[#d6ddd3] bg-[#f7f6ef] px-3 py-1.5 text-[#184c40] hover:bg-[#edf2eb] disabled:opacity-50"
              >
                Tải lại quyền truy cập
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  try {
                    await store.signOut()
                    setError("")
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Không đăng xuất được.")
                  } finally {
                    setBusy(false)
                  }
                }}
                className="cursor-pointer rounded border border-[#d6ddd3] bg-white px-3 py-1.5 text-[#53685f] hover:bg-[#f7f6ef] disabled:opacity-50"
              >
                Đăng xuất
              </button>
            </>
          )}
          <Link className="ml-auto text-[#184c40] hover:underline" href="/">
            ← Về trang khách tham quan
          </Link>
        </div>
      </div>
    </div>
  )
}
