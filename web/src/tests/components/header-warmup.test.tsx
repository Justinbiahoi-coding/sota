import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

const warmShopCatalog = vi.hoisted(() => vi.fn())

vi.mock("@/lib/shop-warmup", () => ({ warmShopCatalog }))
vi.mock("next/navigation", () => ({ usePathname: () => "/" }))
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))
vi.mock("@/lib/cart-context", () => ({
  useCart: () => ({ items: [], totalQty: 0, hydrated: true }),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("Where the header and footer lead", () => {
  it("starts fetching the shop while the visitor reaches for its link, and for no other link", async () => {
    render(<SiteHeader />)
    const menu = screen.getByRole("navigation", { name: "Điều hướng chính" })
    fireEvent.pointerEnter(within(menu).getByRole("link", { name: "Khám phá" }))
    fireEvent.focus(within(menu).getByRole("link", { name: "Khám phá" }))
    await Promise.resolve()
    expect(warmShopCatalog).not.toHaveBeenCalled()

    fireEvent.pointerEnter(within(menu).getByRole("link", { name: "Cửa hàng" }))
    await waitFor(() => expect(warmShopCatalog).toHaveBeenCalledTimes(1))
    fireEvent.focus(within(menu).getByRole("link", { name: "Cửa hàng" }))
    await waitFor(() => expect(warmShopCatalog).toHaveBeenCalledTimes(2))
  })

  it("keeps the 3D hall out of the main menu and lists it with the visit links below", () => {
    render(<SiteHeader />)
    expect(screen.queryByRole("link", { name: /Sảnh 3D/ })).not.toBeInTheDocument()
    cleanup()
    render(<SiteFooter />)
    expect(screen.getByRole("link", { name: "Sảnh 3D" })).toHaveAttribute("href", "/tham-quan")
  })
})
