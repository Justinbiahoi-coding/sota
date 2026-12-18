import {
  INNER_WALL_SLOTS,
  MAX_GALLERY_PRODUCTS,
  OUTER_WALL_SLOTS,
  Shop3DGallery,
  buildGallerySlots,
} from "@/components/shop/shop-gallery-3d"
import type { Product } from "@/lib/mock-data"
import { cleanup, render, screen } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt || "image"} />,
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

vi.mock("@/lib/cart-context", () => ({
  useCart: () => ({
    items: [],
    hydrated: true,
    addItem: vi.fn(),
  }),
}))

function makeProducts(count: number): Product[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `prod-${idx + 1}`,
    slug: `prod-${idx + 1}`,
    name: `Vật phẩm ${idx + 1}`,
    price: 100000 + idx * 1000,
    image: `https://cdn.example.com/${idx + 1}.jpg`,
    inventory: 5,
    museumSlug: "hirshhorn",
    inspiredByArtifactId: null,
    category: "Lưu niệm",
    description: "Mô tả mẫu",
  }))
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("Shop3DGallery", () => {
  it("caps wall slots to 18 outer and 12 inner frames from at most 24 unique products", () => {
    expect(buildGallerySlots([])).toEqual([])

    const slots = buildGallerySlots(makeProducts(90))
    expect(slots).toHaveLength(OUTER_WALL_SLOTS + INNER_WALL_SLOTS)

    const uniqueProductIds = new Set(slots.map((slot) => slot.product.id))
    expect(uniqueProductIds.size).toBeLessThanOrEqual(MAX_GALLERY_PRODUCTS)
    expect(slots.filter((slot) => slot.isOuter)).toHaveLength(OUTER_WALL_SLOTS)
    expect(slots.filter((slot) => !slot.isOuter)).toHaveLength(INNER_WALL_SLOTS)
  })

  it("renders accessible navigation controls and cleans up on unmount", () => {
    const { unmount } = render(<Shop3DGallery products={makeProducts(4)} />)
    expect(screen.getByRole("button", { name: "Di chuyển sang trái" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Di chuyển sang phải" })).toBeInTheDocument()
    unmount()
  })
})
