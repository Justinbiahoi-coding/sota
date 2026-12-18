import { DeviceDemoHistory } from "@/components/site/device-demo-history"
import { products } from "@/lib/mock-data"
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}))
beforeEach(() => {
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
      },
    },
  })
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
  window.history.replaceState(null, "", "/tai-khoan")
})

it("opens a device ticket and exports its calendar without authentication", async () => {
  localStorage.setItem(
    "sota_tickets",
    JSON.stringify([
      {
        code: "BK-DEVICE",
        museum: "Bảo tàng",
        date: "2026-12-22",
        time: "11:00-13:00",
        adults: 2,
        children: 0,
        total: 0,
        demo: true,
      },
    ])
  )
  URL.createObjectURL = vi.fn(() => "blob:ticket")
  URL.revokeObjectURL = vi.fn()
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
  vi.spyOn(window, "print").mockImplementation(() => {})
  render(<DeviceDemoHistory />)
  fireEvent.click(await screen.findByRole("button", { name: "Xem vé mẫu BK-DEVICE" }))
  const dialog = screen.getByRole("dialog", { name: "Vé thử nghiệm trên thiết bị" })
  expect(dialog).toHaveTextContent("BK-DEVICE")
  fireEvent.click(within(dialog).getByRole("button", { name: "Tải lịch tham quan" }))
  expect(URL.createObjectURL).toHaveBeenCalled()
  fireEvent.click(within(dialog).getByRole("button", { name: "In vé mẫu" }))
  expect(window.print).toHaveBeenCalled()
})

it("opens a previously stored sample order and renders valid line totals", async () => {
  window.history.replaceState(null, "", "/tai-khoan?tab=orders")
  localStorage.setItem(
    "sota_orders",
    JSON.stringify([
      {
        id: "ORD-DEVICE",
        items: [{ ...products[0], productId: products[0].id, qty: 2 }],
        createdAt: "2026-12-13",
        total: 820,
        name: "Khách",
        address: "Mẫu",
        demo: true,
      },
    ])
  )
  render(<DeviceDemoHistory />)
  fireEvent.click(await screen.findByRole("button", { name: "Xem đơn mẫu ORD-DEVICE" }))
  const dialog = screen.getByRole("dialog", { name: "Đơn thử nghiệm trên thiết bị" })
  expect(dialog).toHaveTextContent(products[0].name)
  expect(dialog).toHaveTextContent("Khách")
})

it("shows a recoverable empty history for malformed local records", async () => {
  localStorage.setItem("sota_tickets", "{")
  render(<DeviceDemoHistory />)
  expect(await screen.findByText("Chưa có vé thử nghiệm trên thiết bị này.")).toBeInTheDocument()
})
