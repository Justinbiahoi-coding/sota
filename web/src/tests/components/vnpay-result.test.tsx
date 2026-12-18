import ResultPage from "@/app/gio-hang/ket-qua-vnpay/page"
import { CartProvider } from "@/lib/cart-context"
import { cartFingerprint, readVnpayDraft, saveVnpayDraft } from "@/lib/vnpay-checkout"
// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({ get: vi.fn(), link: vi.fn() }))
const id = "ec90895e-efa1-4f6a-8f88-63c340e4de61"
const item = {
  productId: id,
  name: "Bưu thiếp",
  price: 40000,
  qty: 1,
  image: "/souvenirs-editorial.webp",
}

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}))
vi.mock("@/lib/api/client", () => ({
  ApiClientError: class extends Error {
    status = 401
  },
  api: { shopOrders: { get: mocks.get, vnpayLink: mocks.link } },
}))

function open(query = `?vnp_TxnRef=${id.replaceAll("-", "")}&vnp_ResponseCode=00`) {
  window.history.replaceState(null, "", "/gio-hang/ket-qua-vnpay" + query)
  render(
    <CartProvider>
      <ResultPage />
    </CartProvider>
  )
}

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.resetAllMocks()
})

it("ignores a successful return parameter until the server confirms the stored order", async () => {
  localStorage.setItem("sota_cart", JSON.stringify([item]))
  saveVnpayDraft({ cartId: id, orderId: id, fingerprint: cartFingerprint([item]) })
  mocks.get.mockResolvedValueOnce({
    data: { order: { payment_method: "vnpay_sandbox", payment_status: "unpaid" } },
  })
  mocks.link.mockResolvedValue({ data: { payment_url: "https://invalid.example/payment" } })
  mocks.get.mockResolvedValueOnce({
    data: {
      order: { payment_method: "vnpay_sandbox", payment_status: "paid" },
      invoice: { invoice_number: "SHP-27" },
    },
  })
  open()
  expect(await screen.findByText("Chờ VNPay Sandbox xác nhận")).toBeInTheDocument()
  expect(localStorage.getItem("sota_cart")).toContain(id)
  fireEvent.click(screen.getByRole("button", { name: "Tiếp tục tại VNPay" }))
  expect(await screen.findByRole("alert")).toHaveTextContent("Chưa mở được phiên")
  fireEvent.click(screen.getByRole("button", { name: "Kiểm tra lại" }))
  expect(await screen.findByText(/SHP-27/)).toBeInTheDocument()
  await waitFor(() => expect(localStorage.getItem("sota_cart")).toBe("[]"))
  expect(readVnpayDraft()).toBeNull()
})

it("stops checking after about 20 seconds and says what to do next", async () => {
  vi.useFakeTimers()
  try {
    mocks.get.mockResolvedValue({
      data: { order: { payment_method: "vnpay_sandbox", payment_status: "unpaid" } },
    })
    open()
    for (let i = 0; i < 12; i += 1) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2500)
      })
    }
    expect(mocks.get).toHaveBeenCalledTimes(10)
    expect(screen.getByText("VNPay Sandbox chưa gửi kết quả")).toBeInTheDocument()
    expect(screen.getByText(/khoảng 20 giây/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Xem lịch sử đơn" })).toHaveAttribute(
      "href",
      "/tai-khoan?tab=orders"
    )
  } finally {
    vi.useRealTimers()
  }
})

it("shows a failed order and preserves the cart for another attempt", async () => {
  localStorage.setItem("sota_cart", JSON.stringify([item]))
  saveVnpayDraft({ cartId: id, orderId: id, fingerprint: cartFingerprint([item]) })
  mocks.get.mockResolvedValue({
    data: { order: { payment_method: "vnpay_sandbox", payment_status: "failed" } },
  })
  open()
  expect(await screen.findByRole("alert")).toHaveTextContent("Thanh toán Sandbox chưa hoàn tất")
  expect(localStorage.getItem("sota_cart")).toContain(id)
  expect(readVnpayDraft()).toBeNull()
})

it("rejects missing references and non-Sandbox orders", async () => {
  open("?order=invalid")
  expect(screen.getByRole("alert")).toHaveTextContent("Thiếu mã đơn")
  expect(mocks.get).not.toHaveBeenCalled()
  cleanup()
  mocks.get.mockResolvedValue({
    data: { order: { payment_method: "simulation", payment_status: "paid" } },
  })
  open(`?order=${id}`)
  expect(await screen.findByRole("alert")).toHaveTextContent("Chưa xem được trạng thái")
})
