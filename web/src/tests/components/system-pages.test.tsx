import ErrorBoundary from "@/app/error"
import GlobalError from "@/app/global-error"
import NotFound from "@/app/not-found"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: { href: string; children: ReactNode; className?: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("System 404 and Error recovery pages", () => {
  it("renders editorial 404 page with navigation back to core sections", () => {
    render(<NotFound />)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Phòng trưng bày này")
    expect(screen.getByRole("link", { name: /Về trang chủ/i })).toHaveAttribute("href", "/")
    expect(screen.getByRole("link", { name: /Khám phá bảo tàng/i })).toHaveAttribute(
      "href",
      "/kham-pha"
    )
    expect(screen.getByRole("link", { name: /Cửa hàng lưu niệm/i })).toHaveAttribute(
      "href",
      "/cua-hang"
    )
  })

  it("renders error boundary with digest and triggers reset on retry", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    const reset = vi.fn()
    const err = Object.assign(new Error("boom"), { digest: "DIGEST-42" })

    render(<ErrorBoundary error={err} reset={reset} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Đã có sự cố khi hiển thị trang")
    expect(screen.getByText(/DIGEST-42/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /Thử tải lại/i }))
    expect(reset).toHaveBeenCalledTimes(1)
    expect(consoleError).toHaveBeenCalledWith(err)
  })

  it("renders its own document when the root layout fails and retries on request", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    const retry = vi.fn()
    const err = Object.assign(new Error("layout down"), { digest: "ROOT-7" })

    render(<GlobalError error={err} retry={retry} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Trang chưa mở được")
    expect(screen.getByText(/ROOT-7/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Về trang chủ" })).toHaveAttribute("href", "/")
    fireEvent.click(screen.getByRole("button", { name: "Thử tải lại" }))
    expect(retry).toHaveBeenCalledTimes(1)
    expect(consoleError).toHaveBeenCalledWith(err)
  })
})
