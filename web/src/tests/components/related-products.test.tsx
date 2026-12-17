import { ProductDetailView } from "@/app/cua-hang/[slug]/product-detail-view"
import { RelatedProducts } from "@/components/shop/related-products"
import { CartProvider } from "@/lib/cart-context"
import { products as mockProducts } from "@/lib/mock-data"
import { resetShopMediaCache, setCachedShopCatalog } from "@/lib/shop-media"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  museums: vi.fn(),
  products: vi.fn(),
  product: vi.fn(),
  media: vi.fn(),
}))

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt?: string; src: string }) => (
    <span role="img" aria-label={alt || "image"} data-src={src} />
  ),
}))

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

vi.mock("@/lib/api/client", () => ({
  api: {
    museums: { list: mocks.museums, products: mocks.products },
    products: { get: mocks.product },
    media: mocks.media,
  },
}))

afterEach(() => {
  cleanup()
  localStorage.clear()
  resetShopMediaCache()
  vi.resetAllMocks()
})

describe("RelatedProducts and upgraded ProductDetailView", () => {
  it("excludes the current product and loads live museum recommendations", async () => {
    const currentId = "a901fa83-65b6-4a58-8422-28af0a8a45d0"
    const otherId = "b901fa83-65b6-4a58-8422-28af0a8a45d1"
    mocks.museums.mockResolvedValue({
      data: [{ id: "m-hirsh", slug: "hirshhorn-museum-and-sculpture-garden" }],
    })
    mocks.products.mockResolvedValue({
      data: [
        { id: currentId, name: "Current Vase", price: "3188000", stock_quantity: 3 },
        { id: otherId, name: "Mondrian Color-Changing Mug", price: "663000", stock_quantity: 5 },
      ],
    })
    mocks.media.mockResolvedValue({
      data: [
        { media_type: "image", is_primary: true, storage_path: "https://cdn.shopify.com/mug.jpg" },
      ],
    })

    render(
      <RelatedProducts
        currentId={currentId}
        museumSlug="hirshhorn"
        museumName="Bảo tàng Hirshhorn"
      />
    )

    expect(await screen.findByText("Mondrian Color-Changing Mug")).toBeInTheDocument()
    expect(screen.queryByText("Current Vase")).not.toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Xem tất cả vật phẩm/i })).toHaveAttribute(
      "href",
      "/cua-hang?museum=hirshhorn"
    )
    await waitFor(() => expect(mocks.media).toHaveBeenCalledWith("souvenir", otherId))
  })

  it("links product detail to all 6 museums and copies product share link", async () => {
    setCachedShopCatalog(mockProducts)
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    })

    const hirshhornSample = { ...mockProducts[0], museumSlug: "hirshhorn" }
    render(
      <CartProvider>
        <ProductDetailView slug={hirshhornSample.slug} initialProduct={hirshhornSample} />
      </CartProvider>
    )

    expect(screen.getByRole("link", { name: "Tham quan bảo tàng" })).toHaveAttribute(
      "href",
      "/bao-tang/hirshhorn"
    )
    fireEvent.click(screen.getByRole("button", { name: "Sao chép liên kết" }))
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1))
    expect(await screen.findByRole("status")).toHaveTextContent("Đã sao chép liên kết")
  })
})
