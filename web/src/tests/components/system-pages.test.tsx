import ErrorBoundary from "@/app/error"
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
})
