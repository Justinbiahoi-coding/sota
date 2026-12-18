import { ProductDetailView } from "@/app/cua-hang/[slug]/product-detail-view"
import ShopPage from "@/app/cua-hang/page"
import CartPage from "@/app/gio-hang/page"
import AccountPage from "@/app/tai-khoan/page"
import { SiteHeader } from "@/components/site/site-header"
import { CartProvider } from "@/lib/cart-context"
import { products } from "@/lib/mock-data"
import { resetShopMediaCache } from "@/lib/shop-media"
import { formatVndOrPrice } from "@/lib/shop-price"
import { cartFingerprint, readVnpayDraft, saveVnpayDraft } from "@/lib/vnpay-checkout"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

it("renders amounts printed in the visitor's booking and order history", () => {
  expect(formatVndOrPrice("0")).toBe("Miễn phí")
  expect(formatVndOrPrice("540")).toBe("$5.40")
  expect(formatVndOrPrice("54000.25")).toBe("54.000₫")
  expect(formatVndOrPrice("—", "Chưa rõ")).toBe("Chưa rõ")
})

const mocks = vi.hoisted(() => ({
  pathname: "/",
  getUser: vi.fn(),
  signOut: vi.fn(),
  profile: vi.fn(),
  updateProfile: vi.fn(),
  updateUser: vi.fn(),
  tickets: vi.fn(),
  cancelTicket: vi.fn(),
  orders: vi.fn(),
  order: vi.fn(),
  cancelOrder: vi.fn(),
  museums: vi.fn(),
  products: vi.fn(),
  product: vi.fn(),
  media: vi.fn(),
  push: vi.fn(),
  carts: vi.fn(),
  createCart: vi.fn(),
  addCartItem: vi.fn(),
  purchase: vi.fn(),
  startVnpay: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ push: mocks.push, refresh: vi.fn() }),
}))
vi.mock("next/image", () => ({
  default: ({ alt, onError }: { alt: string; onError?: () => void }) => (
    <span role="img" aria-label={alt || "Ảnh sản phẩm"} onClick={onError} />
  ),
}))
vi.mock("@/components/shop/shop-gallery-3d", () => ({
  Shop3DGallery: () => <p>Phòng lưu niệm 3D</p>,
}))
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: { getUser: mocks.getUser, signOut: mocks.signOut, updateUser: mocks.updateUser },
  }),
}))
vi.mock("@/lib/api/client", () => ({
  ApiClientError: Error,
  api: {
    museums: { list: mocks.museums, products: mocks.products },
    products: { get: mocks.product },
    media: mocks.media,
    me: { get: mocks.profile, update: mocks.updateProfile },
    ticketOrders: { list: mocks.tickets, cancel: mocks.cancelTicket },
    shopOrders: { list: mocks.orders, get: mocks.order, cancel: mocks.cancelOrder },
    carts: {
      list: mocks.carts,
      create: mocks.createCart,
      addItem: mocks.addCartItem,
      checkout: mocks.purchase,
      startVnpay: mocks.startVnpay,
    },
  },
}))

const orderId = "ec90895e-efa1-4f6a-8f88-63c340e4de61"
const sample = products[0]

function saveCart(...items: typeof products) {
  localStorage.setItem(
    "sota_cart",
    JSON.stringify(
      items.map(({ id, name, image, inventory, price, museumSlug }) => ({
        productId: id,
        name,
        image,
        inventory,
        price,
        museumSlug,
        qty: 1,
      }))
    )
  )
}

function fillCheckout() {
  fireEvent.change(screen.getByLabelText("Họ và tên"), { target: { value: "Khách tham quan" } })
  fireEvent.change(screen.getByLabelText("Số điện thoại"), { target: { value: "2025550103" } })
  fireEvent.change(screen.getByLabelText("Địa chỉ giao hàng"), {
    target: { value: "Washington D.C." },
  })
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  mocks.museums.mockResolvedValue({ data: [] })
  mocks.getUser.mockResolvedValue({ data: { user: null } })
  mocks.profile.mockResolvedValue({})
  mocks.tickets.mockResolvedValue({ data: [] })
  mocks.orders.mockResolvedValue({ data: [] })
  mocks.media.mockResolvedValue({ data: [] })
  mocks.updateProfile.mockResolvedValue({})
  mocks.updateUser.mockResolvedValue({ error: null })
  mocks.signOut.mockResolvedValue({ error: null })
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.setAttribute("open", "")
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.removeAttribute("open")
        this.dispatchEvent(new Event("close"))
      },
    },
  })
})
afterEach(() => {
  cleanup()
  resetShopMediaCache()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.resetAllMocks()
  window.history.replaceState(null, "", "/")
})

describe("Souvenir catalogue and product details", () => {
  it("finds products, toggles the opt-in 3D room, and adds to the persistent cart", async () => {
    render(
      <CartProvider>
        <SiteHeader />
        <ShopPage />
      </CartProvider>
    )
    const search = await screen.findByRole("searchbox", { name: "Tìm quà lưu niệm" })
    fireEvent.change(search, { target: { value: "no matching merchandise" } })
    expect(screen.getByText("Không tìm thấy vật phẩm")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Xóa từ khóa" }))
    fireEvent.change(screen.getByLabelText("Danh mục"), { target: { value: "Postcard" } })
    fireEvent.change(screen.getByLabelText("Sắp xếp sản phẩm"), { target: { value: "price-desc" } })
    fireEvent.click(screen.getByRole("button", { name: "Xem phòng 3D" }))
    expect(await screen.findByText("Phòng lưu niệm 3D")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Về danh mục" }))
    fireEvent.click(screen.getByRole("button", { name: "Thêm vào giỏ: " + sample.name }))
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem("sota_cart") ?? "[]")).toHaveLength(1)
    )
    expect(screen.getByText("Đã thêm " + sample.name + " vào giỏ hàng.")).toBeInTheDocument()
    expect(screen.getByText(/1 trong giỏ/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Xem nhanh: " + sample.name }))
    const quick = screen.getByRole("dialog", { name: sample.name })
    expect(within(quick).getByText(/1 trong giỏ/)).toBeInTheDocument()
    fireEvent.click(within(quick).getByRole("button", { name: /Bỏ vào giỏ/ }))
    expect(within(quick).getByText(/2 trong giỏ/)).toBeInTheDocument()
    expect(within(quick).getByRole("link", { name: /Xem đầy đủ/ })).toHaveAttribute(
      "href",
      "/cua-hang/" + sample.slug
    )
    fireEvent.click(within(quick).getByRole("button", { name: "Đóng xem nhanh" }))
    expect(screen.queryByRole("dialog", { name: sample.name })).not.toBeInTheDocument()
    const shelves = screen.getByRole("navigation", { name: "Mua theo bảo tàng" })
    expect(within(shelves).getByRole("button", { name: /Tất cả/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    fireEvent.click(within(shelves).getByRole("button", { name: /Hàng không & Vũ trụ/ }))
    expect(window.location.search).toBe("?museum=hang-khong-vu-tru")
    const card = screen.getAllByRole("article")[0]
    fireEvent.pointerMove(card, { pointerType: "mouse", clientX: 10, clientY: 10 })
    fireEvent.pointerLeave(card)
    expect(card.style.getPropertyValue("--tilt-x")).toBe("")
    expect(screen.getByRole("link", { name: /Giỏ hàng/ })).toHaveAttribute("href", "/gio-hang")
  })

  it("reports catalogue failure, retries and keeps filters usable", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://example.test")
    mocks.museums.mockRejectedValueOnce(new Error("offline"))
    render(
      <CartProvider>
        <ShopPage />
      </CartProvider>
    )
    expect(await screen.findByRole("alert")).toHaveTextContent("Chưa tải được danh mục mới nhất")
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }))
    await waitFor(() => expect(mocks.museums).toHaveBeenCalledTimes(2))
    fireEvent.change(screen.getByLabelText("Bảo tàng"), { target: { value: "hang-khong-vu-tru" } })
    expect(window.location.search).toBe("?museum=hang-khong-vu-tru")
  })

  it("keeps loaded collections searchable and retries only the failed museum", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://example.test")
    mocks.museums.mockResolvedValue({
      data: [
        { id: "asian", slug: "national-museum-of-asian-art", name: "Asian Art" },
        { id: "air", slug: "national-air-and-space-museum", name: "Air and Space" },
      ],
    })
    mocks.products
      .mockResolvedValueOnce({
        data: [
          { id: orderId, name: "Chao Shao-an Boxed Notecards", price: "100000", stock_quantity: 3 },
        ],
      })
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({
        data: [
          {
            id: "a801c903-aeb9-490e-84ff-d1a8e4816c95",
            name: "Mô hình Apollo",
            price: "150000",
            stock_quantity: 3,
          },
        ],
      })

    render(
      <CartProvider>
        <ShopPage />
      </CartProvider>
    )
    expect(await screen.findByText("Một số bộ sưu tập chưa tải được")).toBeVisible()
    const search = screen.getByRole("searchbox")
    fireEvent.change(search, { target: { value: "BAO TANG nghe-thuat chau a" } })
    const card = screen.getByRole("link", { name: /Chao Shao-an/ })
    expect(card).toHaveTextContent("Bưu thiếp")
    fireEvent.change(search, { target: { value: "Bảo tàng Hàng không và Vũ trụ" } })
    expect(screen.queryByText("Không tìm thấy vật phẩm")).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }))
    expect(await screen.findByText("Mô hình Apollo")).toBeVisible()
    expect(screen.queryByText("Một số bộ sưu tập chưa tải được")).not.toBeInTheDocument()
    expect(mocks.museums).toHaveBeenCalledTimes(1)
    expect(mocks.products.mock.calls.map(([id]) => id)).toEqual(["asian", "air", "air"])
  })

  it("displays a mock product, opens its photo, and adds a selected quantity", async () => {
    render(
      <CartProvider>
        <ProductDetailView slug={sample.slug} initialProduct={sample} />
      </CartProvider>
    )
    expect(screen.getByRole("heading", { level: 1, name: sample.name })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Phóng to ảnh sản phẩm" }))
    const dialog = screen.getByRole("dialog", { name: "Ảnh sản phẩm" })
    fireEvent.click(within(dialog).getByRole("button", { name: "Đóng ảnh" }))
    expect(dialog).not.toHaveAttribute("open")
    fireEvent.pointerMove(screen.getByRole("button", { name: "Phóng to ảnh sản phẩm" }), {
      pointerType: "mouse",
      clientX: 5,
      clientY: 5,
    })
    const add = screen.getByRole("button", { name: "Thêm vào giỏ" })
    await waitFor(() => expect(add).toBeEnabled())
    const quantity = screen.getByRole("group", { name: "Số lượng" })
    fireEvent.click(within(quantity).getByRole("button", { name: "Tăng số lượng" }))
    fireEvent.click(add)
    expect(screen.getByText(/2 trong giỏ/)).toBeInTheDocument()
  })

  it("loads product details for a live product URL", async () => {
    mocks.product.mockResolvedValue({
      data: {
        id: orderId,
        name: "Chao Shao-an Boxed Notecards",
        price: "49000",
        stock_quantity: 8,
        museum_id: "m1",
        description: "Bìa cứng",
      },
    })
    mocks.media.mockResolvedValue({
      data: [
        {
          public_url: "https://images.unsplash.com/photo-1519791883288-dc8bd696e667",
          media_type: "image",
        },
      ],
    })
    render(
      <CartProvider>
        <ProductDetailView slug={orderId} initialProduct={null} />
      </CartProvider>
    )
    expect(
      await screen.findByRole("heading", { level: 1, name: "Chao Shao-an Boxed Notecards" })
    ).toBeInTheDocument()
    expect(screen.getAllByText("Bưu thiếp")[0]).toBeInTheDocument()
  })

  it("includes live products, retrieves their media and keeps unlisted items out of the category filter", async () => {
    const hardcover = "b901fa83-65b6-4a58-8422-28af0a8a45d1"
    mocks.museums.mockResolvedValue({
      data: [{ id: "m1", slug: "national-museum-of-natural-history" }],
    })
    mocks.products.mockResolvedValue({
      data: [
        { id: hardcover, name: "Sách bảo tàng", price: "90000", stock_quantity: 2 },
        { id: orderId, name: "Áo vải bảo tàng", price: "59000", stock_quantity: 0 },
      ],
    })
    mocks.media.mockResolvedValue({
      data: [{ storage_bucket: "museum-media", storage_path: "souvenir.webp" }],
    })
    render(
      <CartProvider>
        <ShopPage />
      </CartProvider>
    )
    const book = await screen.findByRole("link", { name: /Sách bảo tàng/ })
    await waitFor(() => expect(mocks.media).toHaveBeenCalledWith("souvenir", hardcover))
    expect(book).toHaveAttribute("href", "/cua-hang/" + hardcover)
    expect(screen.getByRole("button", { name: "Hết hàng Áo vải bảo tàng" })).toBeDisabled()
    fireEvent.click(within(book).getByRole("img"))
    expect(await screen.findByText("Ảnh đang cập nhật")).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText("Danh mục"), { target: { value: "Sách nghệ thuật" } })
    expect(screen.queryByText("Áo vải bảo tàng")).not.toBeInTheDocument()
  })

  it("requests full product pages and resolves every live product image across filter switches", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://example.test")
    const vaseId = "c901fa83-65b6-4a58-8422-28af0a8a45d2"
    const mugId = "d901fa83-65b6-4a58-8422-28af0a8a45d3"
    let resolveDelayed!: (value: {
      data: Array<{ storage_path: string; media_type: string; is_primary: boolean }>
    }) => void
    const delayed = new Promise<{
      data: Array<{ storage_path: string; media_type: string; is_primary: boolean }>
    }>((resolve) => {
      resolveDelayed = resolve
    })

    mocks.museums.mockResolvedValue({
      data: [{ id: "m1", slug: "hirshhorn-museum-and-sculpture-garden" }],
    })
    mocks.products.mockResolvedValue({
      data: [
        { id: vaseId, name: "Mondri Vase - Neon", price: "3188000", stock_quantity: 5 },
        { id: mugId, name: "Mondrian Color-Changing Mug", price: "663000", stock_quantity: 5 },
      ],
    })
    mocks.media.mockImplementation((_type: string, id: string) => {
      if (id === mugId) return delayed
      return Promise.resolve({
        data: [
          {
            media_type: "image",
            is_primary: true,
            storage_path: "https://cdn.shopify.com/vase.jpg",
          },
        ],
      })
    })

    render(
      <CartProvider>
        <ShopPage />
      </CartProvider>
    )
    expect(await screen.findByText("Mondri Vase - Neon")).toBeInTheDocument()
    expect(mocks.products).toHaveBeenCalledWith("m1", { limit: 100 })

    // Switch category filter while second image request is still in-flight
    fireEvent.change(screen.getByLabelText("Danh mục"), { target: { value: "Lưu niệm" } })
    resolveDelayed({
      data: [
        { media_type: "image", is_primary: true, storage_path: "https://cdn.shopify.com/mug.jpg" },
      ],
    })

    const mugLink = await screen.findByRole("link", { name: /Mondrian Color-Changing Mug/ })
    await waitFor(() => expect(within(mugLink).getByRole("img")).toBeInTheDocument())
    expect(screen.queryByText("Ảnh đang cập nhật")).not.toBeInTheDocument()
  })
})

describe("Cart and account workspace", () => {
  it("confirms removal and allows canceling with focus returned to the cart", async () => {
    saveCart(sample)
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    const remove = await screen.findByRole("button", { name: "Xóa " + sample.name })
    fireEvent.click(remove)
    const dialog = screen.getByRole("dialog", { name: "Xóa vật phẩm khỏi giỏ?" })
    expect(dialog).toHaveTextContent(sample.name)
    fireEvent.click(within(dialog).getByRole("button", { name: "Hủy" }))
    expect(dialog).not.toHaveAttribute("open")
    expect(screen.getByText(sample.name)).toBeInTheDocument()
    fireEvent.click(remove)
    fireEvent.click(within(dialog).getByRole("button", { name: "Xóa vật phẩm" }))
    expect(await screen.findByText("Giỏ hàng đang trống")).toBeInTheDocument()
  })

  it("adjusts quantities and confirms a demonstration checkout", async () => {
    saveCart(sample, products[3])
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    const line = await screen.findByRole("group", { name: "Số lượng " + sample.name })
    fireEvent.click(within(line).getByRole("button", { name: "Tăng số lượng " + sample.name }))
    fireEvent.click(within(line).getByRole("button", { name: "Giảm số lượng " + sample.name }))
    fillCheckout()
    fireEvent.submit(
      screen.getByRole("button", { name: "Xác nhận đơn thử nghiệm" }).closest("form")!
    )
    expect(await screen.findByText("Đã xác nhận đơn thử nghiệm")).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem("sota_orders") ?? "[]")).toHaveLength(1)
  })

  it("keeps the cart on price changes and confirms an eligible order through the existing API", async () => {
    saveCart({ ...sample, id: orderId, price: 54000 })
    mocks.carts.mockResolvedValue({ data: [] })
    mocks.product.mockResolvedValue({
      data: { id: orderId, price: "55000", stock_quantity: 1, museum_id: "m1" },
    })
    mocks.createCart.mockResolvedValue({ data: { id: "cart-1", items: [] } })
    mocks.purchase.mockResolvedValue({ data: { invoice: { invoice_number: "INV-01" } } })
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    const submit = await screen.findByRole("button", { name: "Xác nhận đơn thử nghiệm" })
    fireEvent.click(screen.getByRole("button", { name: "Tăng số lượng " + sample.name }))
    const form = submit.closest("form")!
    fillCheckout()
    fireEvent.submit(form)
    expect(await screen.findByText(/Giá hoặc tồn kho đã thay đổi/)).toBeInTheDocument()
    expect(screen.getByText(/Số lượng sẽ giảm/)).toBeInTheDocument()
    expect(submit).toBeDisabled()
    expect(localStorage.getItem("sota_cart")).toContain(orderId)
    expect(mocks.purchase).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Cập nhật " + sample.name }))
    expect(screen.getByLabelText("Họ và tên")).toHaveValue("Khách tham quan")
    expect(JSON.parse(localStorage.getItem("sota_cart") ?? "[]")[0]).toMatchObject({
      price: 55000,
      qty: 1,
      inventory: 1,
    })
    fireEvent.submit(form)
    expect(await screen.findByText("INV-01")).toBeInTheDocument()
    expect(mocks.addCartItem).toHaveBeenCalledWith("cart-1", orderId, 1)
  })

  it("keeps sold-out items visible and blocks checkout until they are removed", async () => {
    saveCart({ ...sample, id: orderId })
    mocks.product.mockResolvedValue({
      data: { id: orderId, price: "54000", stock_quantity: 0, museum_id: "m1" },
    })
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    fireEvent.click(await screen.findByRole("button", { name: "Kiểm tra giá và tồn kho" }))
    expect(await screen.findByText(/Vật phẩm đã hết hàng/)).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: "Cập nhật " + sample.name })
    ).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Xác nhận đơn thử nghiệm" })).toBeDisabled()
    fireEvent.click(screen.getByRole("button", { name: "Xóa " + sample.name }))
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Xóa vật phẩm" })
    )
    expect(screen.getByText("Giỏ hàng đang trống")).toBeInTheDocument()
  })

  it("adopts cart changes made in another tab", async () => {
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    expect(await screen.findByText("Giỏ hàng đang trống")).toBeInTheDocument()
    const otherTab = JSON.stringify([
      { productId: sample.id, name: sample.name, price: sample.price, image: sample.image, qty: 2 },
    ])
    localStorage.setItem("sota_cart", otherTab)
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: "sota_cart", newValue: otherTab }))
    })
    expect(await screen.findByText(sample.name)).toBeInTheDocument()
  })

  it("restores a mixed legacy cart without NaN values or a page crash", async () => {
    localStorage.setItem(
      "sota_cart",
      JSON.stringify([
        null,
        {
          productId: sample.id,
          name: sample.name,
          price: sample.price,
          image: sample.image,
          qty: 1,
        },
        { productId: "broken", qty: 1 },
      ])
    )
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    expect(await screen.findByText(/Đã khôi phục các vật phẩm hợp lệ/)).toBeInTheDocument()
    expect(screen.getByText(sample.name)).toBeInTheDocument()
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument()
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem("sota_cart") ?? "[]")).toHaveLength(1)
    )
    fireEvent.click(screen.getByRole("button", { name: "Đã hiểu" }))
    expect(screen.queryByText(/Đã khôi phục các vật phẩm hợp lệ/)).not.toBeInTheDocument()
  })

  it("replays the original cart after a lost confirmation and a page reload", async () => {
    saveCart({ ...sample, id: orderId, price: 54000 })
    mocks.product.mockResolvedValue({
      data: { id: orderId, price: "54000", stock_quantity: 4, museum_id: "m1" },
    })
    mocks.carts.mockResolvedValue({ data: [] })
    mocks.createCart.mockResolvedValue({ data: { id: "cart-1", items: [] } })
    mocks.purchase
      .mockRejectedValueOnce(new TypeError("lost response"))
      .mockResolvedValueOnce({ data: { invoice: { invoice_number: "INV-RECOVERED" } } })
    const { unmount } = render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    const submit = await screen.findByRole("button", { name: "Xác nhận đơn thử nghiệm" })
    fillCheckout()
    fireEvent.submit(submit.closest("form")!)
    expect(await screen.findByRole("button", { name: "Kiểm tra đơn trước" })).toBeEnabled()
    expect(mocks.purchase).toHaveBeenCalledTimes(1)
    unmount()
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    fireEvent.click(await screen.findByRole("button", { name: "Kiểm tra đơn trước" }))
    expect(await screen.findByText("INV-RECOVERED")).toBeInTheDocument()
    expect(mocks.purchase.mock.calls[0]).toEqual(mocks.purchase.mock.calls[1])
    expect(mocks.createCart).toHaveBeenCalledTimes(1)
    expect(sessionStorage.getItem("sota_simulation_checkout")).toBeNull()
    await waitFor(() => expect(localStorage.getItem("sota_cart")).toBe("[]"))
  })

  it("allows cart corrections after the server explicitly rejects unavailable stock", async () => {
    saveCart({ ...sample, id: orderId, price: 54000 })
    mocks.product.mockResolvedValue({
      data: { id: orderId, price: "54000", stock_quantity: 4, museum_id: "m1" },
    })
    mocks.carts.mockResolvedValue({ data: [] })
    mocks.createCart.mockResolvedValue({ data: { id: "cart-1", items: [] } })
    mocks.purchase.mockRejectedValueOnce(
      Object.assign(new Error("Unavailable"), { code: "out_of_stock", status: 400 })
    )
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    const submit = await screen.findByRole("button", { name: "Xác nhận đơn thử nghiệm" })
    fillCheckout()
    fireEvent.submit(submit.closest("form")!)
    expect(await screen.findByRole("alert")).toHaveTextContent("không còn đủ hàng")
    expect(submit).toBeEnabled()
    expect(sessionStorage.getItem("sota_simulation_checkout")).toBeNull()
    expect(localStorage.getItem("sota_cart")).toContain(orderId)
  })

  it("offers the live Sandbox option while retaining the separate simulation flow", async () => {
    vi.stubEnv("NEXT_PUBLIC_VNPAY_SANDBOX_ENABLED", "true")
    saveCart({ ...sample, id: orderId, price: 55000 })
    mocks.product.mockResolvedValue({
      data: { id: orderId, price: "55000", stock_quantity: sample.inventory, museum_id: "m1" },
    })
    mocks.carts.mockResolvedValue({ data: [] })
    mocks.createCart.mockResolvedValue({ data: { id: "cart-1", items: [] } })
    mocks.startVnpay.mockResolvedValue({
      data: { order_id: orderId, payment_url: "https://invalid.example/" },
    })
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    const sandbox = await screen.findByRole("button", { name: "Thanh toán qua VNPay Sandbox" })
    expect(screen.getByRole("button", { name: "Xác nhận đơn thử nghiệm" })).toBeEnabled()
    fillCheckout()
    fireEvent(
      sandbox.closest("form")!,
      new SubmitEvent("submit", { bubbles: true, cancelable: true, submitter: sandbox })
    )
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không thể mở liên kết VNPay Sandbox"
    )
    expect(mocks.startVnpay).toHaveBeenCalledWith("cart-1", expect.any(Object), "85000.00")
    expect(mocks.purchase).not.toHaveBeenCalled()
    expect(readVnpayDraft()?.cartId).toBe("cart-1")
    expect(localStorage.getItem("sota_cart")).toContain(orderId)
  })

  it("retries a previously prepared sandbox cart without reserving a second cart", async () => {
    vi.stubEnv("NEXT_PUBLIC_VNPAY_SANDBOX_ENABLED", "true")
    saveCart({ ...sample, id: orderId, price: 55000 })
    saveVnpayDraft({
      cartId: "cart-previous",
      fingerprint: cartFingerprint([{ productId: orderId, price: 55000, qty: 1 }]),
    })
    mocks.startVnpay.mockRejectedValue(new TypeError("offline"))
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )
    const sandbox = await screen.findByRole("button", { name: "Thanh toán qua VNPay Sandbox" })
    fillCheckout()
    fireEvent(
      sandbox.closest("form")!,
      new SubmitEvent("submit", { bubbles: true, cancelable: true, submitter: sandbox })
    )
    expect(await screen.findByRole("alert")).toHaveTextContent("Giỏ hàng vẫn được lưu")
    expect(mocks.startVnpay).toHaveBeenCalledWith("cart-previous", expect.any(Object), "85000.00")
    expect(mocks.createCart).not.toHaveBeenCalled()
  })

  it("shows the guest sign-in and a recoverable account error", async () => {
    mocks.getUser.mockRejectedValueOnce(new Error("offline"))
    render(<AccountPage />)
    expect(await screen.findByRole("alert")).toHaveTextContent("Chưa tải được tài khoản")
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }))
    expect(await screen.findByRole("link", { name: "Đăng nhập" })).toHaveAttribute(
      "href",
      "/dang-nhap"
    )
  })

  it("retries ticket loading and opens the QR drawer", async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: { email: "guest@example.test", user_metadata: {} } },
    })
    mocks.tickets.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({
      data: [
        {
          id: "t1",
          entry_code: "BK-555",
          visit_date: "2026-12-09",
          time_slot: "11:00–13:00",
          total_amount: "0",
          status: "confirmed",
          items: [{ quantity: 2 }],
        },
      ],
    })
    render(<AccountPage />)
    expect(await screen.findByText("Chưa tải được danh sách vé")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Tải lại vé" }))
    fireEvent.click(await screen.findByRole("button", { name: "Xem mã QR" }))
    const drawer = screen.getByRole("dialog", { name: "Mã vé tham quan" })
    expect(drawer).toHaveTextContent("BK-555")
    fireEvent.click(within(drawer).getByRole("button", { name: "Đóng" }))
    expect(drawer).not.toHaveAttribute("open")
  })

  it("opens a fulfilled order, retries details and keeps the invoice number visible", async () => {
    window.history.replaceState(null, "", "/tai-khoan?tab=orders")
    mocks.getUser.mockResolvedValue({
      data: { user: { email: "guest@example.test", user_metadata: {} } },
    })
    mocks.orders.mockResolvedValue({
      data: [
        {
          id: orderId,
          status: "shipped",
          total_amount: "54000",
          shipping_name: "Test User",
          shipping_address: "Washington",
          created_at: "2026-12-06",
        },
      ],
    })
    mocks.order.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({
      data: {
        order: { id: orderId },
        invoice: { invoice_number: "SOTA-100" },
        items: [
          { product_id: orderId, quantity: 1, product_name: "Bưu thiếp", unit_price: "54000" },
        ],
      },
    })
    render(<AccountPage />)
    fireEvent.click(await screen.findByRole("button", { name: "Xem chi tiết" }))
    expect(await screen.findByText("Chưa tải được vật phẩm")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }))
    await waitFor(() => expect(screen.getByRole("dialog")).toHaveTextContent("SOTA-100"))
  })

  it("saves profile details and changes the password", async () => {
    window.history.replaceState(null, "", "/tai-khoan?tab=profile")
    mocks.getUser.mockResolvedValue({
      data: { user: { email: "guest@example.test", user_metadata: {} } },
    })
    mocks.updateProfile.mockRejectedValueOnce(new Error("Lỗi kết nối"))
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test")
    render(<AccountPage />)
    fireEvent.click(await screen.findByRole("button", { name: "Sửa hồ sơ" }))
    const profile = within(screen.getByRole("dialog", { name: "Sửa hồ sơ" }))
    fireEvent.change(profile.getByLabelText("Họ và tên hiển thị"), {
      target: { value: "Khách Sota" },
    })
    fireEvent.change(profile.getByLabelText("Số điện thoại"), { target: { value: "2025550103" } })
    const form = profile.getByRole("button", { name: "Lưu thay đổi" }).closest("form")!
    fireEvent.submit(form)
    expect(await profile.findByRole("alert")).toHaveTextContent("Lỗi kết nối")
    fireEvent.submit(form)
    expect(await screen.findByText("Đã cập nhật thông tin hồ sơ.")).toBeInTheDocument()
    fireEvent.click(profile.getByRole("button", { name: "Đóng" }))
    fireEvent.click(screen.getByRole("button", { name: "Đổi mật khẩu" }))
    fireEvent.change(screen.getByLabelText("Mật khẩu mới"), { target: { value: "Password-1256" } })
    fireEvent.change(screen.getByLabelText("Nhập lại mật khẩu mới"), {
      target: { value: "Mismatched" },
    })
    fireEvent.submit(screen.getByRole("button", { name: "Cập nhật mật khẩu" }).closest("form")!)
    expect(await screen.findByRole("alert")).toHaveTextContent("Hai mật khẩu chưa khớp nhau.")
    fireEvent.change(screen.getByLabelText("Nhập lại mật khẩu mới"), {
      target: { value: "Password-1256" },
    })
    fireEvent.submit(screen.getByRole("button", { name: "Cập nhật mật khẩu" }).closest("form")!)
    expect(await screen.findByText("Đã đổi mật khẩu thành công.")).toBeInTheDocument()
  })

  it("cancels a confirmed ticket and surfaces cancellation errors cleanly", async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: { email: "guest@example.test", user_metadata: {} } },
    })
    mocks.tickets.mockResolvedValue({
      data: [
        {
          id: "t1",
          entry_code: "BK-999",
          visit_date: "2026-12-25",
          time_slot: "09:00-11:00",
          total_amount: "0",
          status: "confirmed",
          items: [{ quantity: 1 }],
        },
      ],
    })
    mocks.cancelTicket
      .mockRejectedValueOnce(Object.assign(new Error("Passed"), { code: "visit_date_passed" }))
      .mockResolvedValueOnce(undefined)

    render(<AccountPage />)
    fireEvent.click(await screen.findByRole("button", { name: "Hủy vé Bảo tàng Smithsonian" }))
    const dialog = screen.getByRole("dialog", { name: "Xác nhận hủy vé tham quan?" })
    fireEvent.click(within(dialog).getByRole("button", { name: "Hủy vé" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("hôm nay hoặc đã qua")

    fireEvent.click(screen.getByRole("button", { name: "Hủy vé Bảo tàng Smithsonian" }))
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Xác nhận hủy vé tham quan?" })).getByRole(
        "button",
        { name: "Hủy vé" }
      )
    )
    await waitFor(() => expect(mocks.cancelTicket).toHaveBeenCalledWith("t1"))
    expect(await screen.findByText("Đã hủy")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Xem mã QR" })).not.toBeInTheDocument()
  })

  it("cancels confirmed simulation orders and renders itemized shipping details", async () => {
    window.history.replaceState(null, "", "/tai-khoan?tab=orders")
    mocks.getUser.mockResolvedValue({
      data: { user: { email: "guest@example.test", user_metadata: {} } },
    })
    mocks.orders.mockResolvedValue({
      data: [
        {
          id: orderId,
          status: "confirmed",
          payment_method: "simulation",
          shipping_fee: "30000",
          total_amount: "84000",
          shipping_name: "Test User",
          shipping_address: "Washington",
          created_at: "2026-12-06",
        },
      ],
    })
    mocks.order.mockResolvedValue({
      data: {
        order: { id: orderId, shipping_fee: "30000" },
        invoice: { invoice_number: "SOTA-200" },
        items: [
          { product_id: orderId, quantity: 2, product_name: "Bưu thiếp", unit_price: "27000" },
        ],
      },
    })
    mocks.cancelOrder.mockResolvedValueOnce(undefined)

    render(<AccountPage />)
    fireEvent.click(await screen.findByRole("button", { name: "Xem chi tiết" }))
    const detail = screen.getByRole("dialog", { name: "Chi tiết đơn hàng" })
    await waitFor(() => expect(detail).toHaveTextContent("Phí vận chuyển"))
    expect(detail).toHaveTextContent("SOTA-200")
    fireEvent.click(within(detail).getByRole("button", { name: "Đóng" }))

    fireEvent.click(screen.getByRole("button", { name: "Hủy đơn SOTA-200" }))
    const confirm = screen.getByRole("dialog", { name: "Xác nhận hủy đơn hàng?" })
    fireEvent.click(within(confirm).getByRole("button", { name: "Hủy đơn" }))
    await waitFor(() => expect(mocks.cancelOrder).toHaveBeenCalledWith(orderId))
    expect(await screen.findByText("Đã hủy")).toBeInTheDocument()
  })
})
