// @vitest-environment jsdom
import type { ReactNode } from "react"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AuthScene } from "@/components/auth/auth-scene"
import { AuthShowcase } from "@/components/auth/auth-showcase"
import QuenMatKhauPage from "@/app/quen-mat-khau/page"
import DatLaiMatKhauPage from "@/app/dat-lai-mat-khau/page"

const pushMock = vi.fn()
const refreshMock = vi.fn()
const signInWithPasswordMock = vi.fn()
const signUpMock = vi.fn()
const resetPasswordForEmailMock = vi.fn()
const updateUserMock = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}))

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt ?? "image"} />,
}))

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string
    children: ReactNode
    className?: string
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: signInWithPasswordMock,
      signUp: signUpMock,
      resetPasswordForEmail: resetPasswordForEmailMock,
      updateUser: updateUserMock,
    },
  }),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  window.history.replaceState({}, "", "/")
})

describe("AuthShowcase", () => {
  it("switches exhibition plates and updates live patron card preview", async () => {
    const { container } = render(
      <AuthShowcase mode="register" previewName="Minh Khôi" previewEmail="khoi@example.com" />
    )

    expect(screen.getByText("Minh Khôi")).toBeInTheDocument()
    expect(screen.getByText("HỒ SƠ SẴN SÀNG")).toBeInTheDocument()

    const plate2Btn = screen.getByRole("button", { name: /Hàng không & Vũ trụ/i })
    fireEvent.click(plate2Btn)
    expect(plate2Btn).toHaveAttribute("aria-pressed", "true")
    expect(await screen.findByText(/Apollo 11 Command Module/i)).toBeInTheDocument()

    const card = container.querySelector(".sota-patron-card")
    if (card) {
      fireEvent.pointerMove(card, { clientX: 20, clientY: 20 })
      fireEvent.pointerLeave(card)
    }
  })
})

describe("AuthScene", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("preserves ?next= parameter across login and register tabs and links", async () => {
    window.history.replaceState({}, "", "/dang-nhap?next=%2Fdat-ve")
    render(<AuthScene mode="login" />)

    await waitFor(() => {
      const regLinks = screen
        .getAllByRole("link", { name: /Đăng ký/i })
        .map((el) => el.getAttribute("href"))
      expect(regLinks.every((href) => href === "/dang-ky?next=%2Fdat-ve")).toBe(true)
    })
  })

  it("handles Supabase login error translation and successful login redirect", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key"
    window.history.replaceState({}, "", "/dang-nhap?next=%2Fdat-ve")

    signInWithPasswordMock.mockResolvedValueOnce({
      error: { message: "Invalid login credentials" },
    })

    render(<AuthScene mode="login" />)

    fireEvent.change(screen.getByLabelText(/Địa chỉ Email/i), {
      target: { value: "guest@example.com" },
    })
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), {
      target: { value: "WrongPass123" },
    })
    fireEvent.submit(screen.getByRole("button", { name: /Đăng nhập vào Sota/i }).closest("form")!)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email hoặc mật khẩu chưa chính xác"
    )

    signInWithPasswordMock.mockResolvedValueOnce({ error: null })
    fireEvent.submit(screen.getByRole("button", { name: /Đăng nhập vào Sota/i }).closest("form")!)

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/dat-ve")
    })
  })

  it("validates matching passwords and strength meter in register mode", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key"

    render(<AuthScene mode="register" />)

    fireEvent.change(screen.getByLabelText(/Họ và tên/i), { target: { value: "Anh Tuấn" } })
    fireEvent.change(screen.getByLabelText(/Địa chỉ Email/i), {
      target: { value: "tuan@example.com" },
    })
    const pwdInput = screen.getByLabelText(/Mật khẩu \(tối thiểu 8 ký tự\)/i)
    fireEvent.change(pwdInput, { target: { value: "StrongPass@123" } })
    fireEvent.click(screen.getByRole("button", { name: /Hiện mật khẩu/i }))
    expect(pwdInput).toHaveAttribute("type", "text")

    fireEvent.change(screen.getByLabelText(/Nhập lại mật khẩu/i), {
      target: { value: "Mismatch123" },
    })
    expect(screen.getByText(/Mật khẩu xác nhận chưa trùng khớp/i)).toBeInTheDocument()

    fireEvent.submit(screen.getByRole("button", { name: /Tạo tài khoản Sota/i }).closest("form")!)
    expect(await screen.findByRole("alert")).toHaveTextContent("Hai mật khẩu chưa khớp nhau")

    fireEvent.change(screen.getByLabelText(/Nhập lại mật khẩu/i), {
      target: { value: "StrongPass@123" },
    })
    signUpMock.mockResolvedValueOnce({ data: { session: null }, error: null })
    fireEvent.submit(screen.getByRole("button", { name: /Tạo tài khoản Sota/i }).closest("form")!)

    expect(await screen.findByRole("status")).toHaveTextContent("Tài khoản đã được tạo")
  })
})

describe("Password recovery pages", () => {
  it("submits email reset request cleanly and translates errors", async () => {
    resetPasswordForEmailMock.mockResolvedValueOnce({
      error: { message: "Rate limit exceeded" },
    })
    render(<QuenMatKhauPage />)

    fireEvent.change(screen.getByLabelText(/Email tài khoản/i), {
      target: { value: "user@example.com" },
    })
    fireEvent.submit(screen.getByRole("button", { name: /Gửi liên kết đặt lại/i }).closest("form")!)
    expect(await screen.findByRole("alert")).toHaveTextContent("quá nhanh")

    resetPasswordForEmailMock.mockResolvedValueOnce({ error: null })
    fireEvent.submit(screen.getByRole("button", { name: /Gửi liên kết đặt lại/i }).closest("form")!)
    expect(await screen.findByText(/Đã gửi liên kết khôi phục/i)).toBeInTheDocument()
  })

  it("validates and saves new password on reset page", async () => {
    updateUserMock.mockResolvedValueOnce({ error: null })
    render(<DatLaiMatKhauPage />)

    fireEvent.change(screen.getByLabelText(/^Mật khẩu mới$/i), {
      target: { value: "NewPass@2026" },
    })
    fireEvent.change(screen.getByLabelText(/Nhập lại mật khẩu mới/i), {
      target: { value: "OtherPass@2026" },
    })
    fireEvent.submit(screen.getByRole("button", { name: /Lưu mật khẩu mới/i }).closest("form")!)
    expect(await screen.findByRole("alert")).toHaveTextContent("Hai mật khẩu chưa khớp nhau")

    fireEvent.change(screen.getByLabelText(/Nhập lại mật khẩu mới/i), {
      target: { value: "NewPass@2026" },
    })
    fireEvent.submit(screen.getByRole("button", { name: /Lưu mật khẩu mới/i }).closest("form")!)

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/dang-nhap")
    })
  })
})
