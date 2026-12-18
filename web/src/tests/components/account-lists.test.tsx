import { type AccountOrder, AccountOrders, orderCode } from "@/components/account/account-orders"
import { type AccountTicket, AccountTickets } from "@/components/account/account-tickets"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

afterEach(cleanup)

const id = "659e47ab-495a-40f9-a586-b18ae2fdb2bd"
const order = (change: Partial<AccountOrder>): AccountOrder => ({
  id,
  status: "confirmed",
  items: [],
  total: 437000,
  name: "Khách Sota",
  address: "Hà Nội",
  createdAt: "2026-12-18T08:00:00Z",
  ...change,
})
const ticket = (change: Partial<AccountTicket>): AccountTicket => ({
  id: "t1",
  code: "BK-555",
  museum: "Bảo tàng Hàng không và Vũ trụ",
  date: "2026-12-24",
  time: "11:00–13:00",
  adults: 2,
  children: 0,
  total: 0,
  status: "confirmed",
  ...change,
})

describe("AccountOrders", () => {
  it("names an order by something a person can read instead of its full id", () => {
    expect(orderCode({ id })).toBe("#659E47AB")
    expect(orderCode({ id, invoice: "SOTA-100" })).toBe("SOTA-100")
    expect(orderCode({ id: "DEMO-7" })).toBe("DEMO-7")
  })

  it("says what was ordered, when, for whom and how far it has come", () => {
    render(
      <AccountOrders
        cancellingId={null}
        onOpen={() => {}}
        onCancel={() => {}}
        orders={[
          order({ museum: "Phòng tranh Chân dung Quốc gia" }),
          order({
            id: "b",
            status: "shipped",
            invoice: "SOTA-200",
            items: [
              { name: "Poster", qty: 1, price: 1, image: "" },
              { name: "Postcard", qty: 2, price: 1, image: "" },
            ],
          }),
          order({
            id: "c",
            status: "completed",
            items: [{ name: "Scarf", qty: 1, price: 1, image: "" }],
            name: "",
          }),
          order({ id: "d", status: "pending", sandbox: true, createdAt: "sáng nay" }),
        ]}
      />
    )
    const [first, second, third, fourth] = screen.getAllByRole("listitem")
    expect(
      within(first).getByRole("heading", { name: "Quà từ Phòng tranh Chân dung Quốc gia" })
    ).toBeInTheDocument()
    expect(within(first).getByText("Đơn #659E47AB")).toBeInTheDocument()
    expect(
      within(first).getByText("Đặt ngày 18 tháng 12, 2026, giao tới Khách Sota.")
    ).toBeInTheDocument()
    expect(within(first).getByText("Đã xác nhận")).toHaveTextContent("bước 2 trên 4")
    expect(first.querySelectorAll('.sota-order__track [data-done="true"]')).toHaveLength(2)
    expect(first.textContent).not.toContain(id)

    expect(
      within(second).getByRole("heading", { name: "Poster và 1 món khác" })
    ).toBeInTheDocument()
    expect(within(second).getByText("Đơn SOTA-200")).toBeInTheDocument()
    expect(within(second).getByText("Đang giao hàng")).toBeInTheDocument()
    // An order on its way can no longer be cancelled.
    expect(within(second).queryByRole("button", { name: /Hủy đơn/ })).not.toBeInTheDocument()

    expect(within(third).getByRole("heading", { name: "Scarf" })).toBeInTheDocument()
    expect(within(third).getByText("Đặt ngày 18 tháng 12, 2026.")).toBeInTheDocument()
    expect(third.querySelectorAll('.sota-order__track [data-done="true"]')).toHaveLength(4)

    expect(within(fourth).getByRole("heading", { name: "Đơn quà lưu niệm" })).toBeInTheDocument()
    expect(within(fourth).getByText("Đặt ngày sáng nay, giao tới Khách Sota.")).toBeInTheDocument()
    expect(
      within(fourth).getByRole("link", { name: "Xem trạng thái VNPay Sandbox" })
    ).toHaveAttribute("href", "/gio-hang/ket-qua-vnpay?order=d")
  })

  it("strikes a cancelled order, labels sample orders and unknown states plainly", () => {
    render(
      <AccountOrders
        cancellingId={null}
        onOpen={() => {}}
        onCancel={() => {}}
        orders={[
          order({ status: "cancelled" }),
          order({ id: "demo-1", demo: true, total: 12 }),
          order({ id: "x", status: "on_hold" }),
        ]}
      />
    )
    const [cancelled, demo, unknown] = screen.getAllByRole("listitem")
    expect(cancelled).toHaveAttribute("data-cancelled", "true")
    expect(within(cancelled).getByText("Đã hủy")).toBeInTheDocument()
    expect(cancelled.querySelector(".sota-order__track")).toBeNull()
    expect(within(demo).getByText("Đã xác nhận đơn thử nghiệm")).toBeInTheDocument()
    expect(within(demo).queryByRole("button", { name: /Hủy đơn/ })).not.toBeInTheDocument()
    expect(within(unknown).getByText("on_hold")).toBeInTheDocument()
  })

  it("opens and cancels the right order", () => {
    const onOpen = vi.fn()
    const onCancel = vi.fn()
    const confirmed = order({})
    const { rerender } = render(
      <AccountOrders cancellingId={null} onOpen={onOpen} onCancel={onCancel} orders={[confirmed]} />
    )
    fireEvent.click(screen.getByRole("button", { name: "Xem chi tiết" }))
    expect(onOpen).toHaveBeenCalledWith(confirmed)
    fireEvent.click(screen.getByRole("button", { name: "Hủy đơn #659E47AB" }))
    expect(onCancel).toHaveBeenCalledWith(confirmed)
    rerender(
      <AccountOrders cancellingId={id} onOpen={onOpen} onCancel={onCancel} orders={[confirmed]} />
    )
    expect(screen.getByRole("button", { name: "Hủy đơn #659E47AB" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Hủy đơn #659E47AB" })).toHaveTextContent("Đang hủy…")
  })
})

describe("AccountTickets", () => {
  it("prints the visit day on the stub and the rest on the ticket", () => {
    render(
      <AccountTickets
        cancellingId={null}
        onShowCode={() => {}}
        onCancel={() => {}}
        tickets={[
          ticket({ invoice: "INV-45" }),
          ticket({
            id: "t2",
            code: "BK-777",
            adults: 3,
            children: 1,
            total: 150000,
            status: "used",
          }),
          ticket({
            id: undefined,
            code: "DEMO-1",
            date: "Thứ Bảy tuần này",
            adults: undefined,
            total: 20,
            demo: true,
            status: undefined,
          }),
        ]}
      />
    )
    const [first, second, third] = screen.getAllByRole("listitem")
    expect(first.querySelector(".sota-ticket__date")).toHaveTextContent("24tháng 12, 2026Thứ Năm")
    expect(
      within(first).getByRole("heading", { name: "Bảo tàng Hàng không và Vũ trụ" })
    ).toBeInTheDocument()
    expect(within(first).getByText("11:00–13:00")).toBeInTheDocument()
    expect(within(first).getByText("2 khách")).toBeInTheDocument()
    expect(within(first).getByText("Miễn phí")).toBeInTheDocument()
    expect(within(first).getByText("INV-45")).toBeInTheDocument()
    expect(within(first).getByText("Đã xác nhận")).toBeInTheDocument()

    expect(within(second).getByText("3 khách (gồm 1 trẻ em)")).toBeInTheDocument()
    expect(within(second).getByText("Đã soát vé")).toBeInTheDocument()
    expect(second.querySelector(".sota-ticket__facts span:last-child")?.textContent).toMatch(
      /150\.000/
    )
    // A ticket that has been used can still show its code, but can no longer be cancelled.
    expect(within(second).getByRole("button", { name: "Xem mã QR" })).toBeInTheDocument()
    expect(within(second).queryByRole("button", { name: /Hủy vé/ })).not.toBeInTheDocument()

    expect(third.querySelector(".sota-ticket__date")).toHaveTextContent("Thứ Bảy tuần này")
    expect(third.querySelector(".sota-ticket__status")).toBeNull()
  })

  it("shows the code, cancels, and hides both once the ticket is cancelled", () => {
    const onShowCode = vi.fn()
    const onCancel = vi.fn()
    const confirmed = ticket({})
    const { rerender } = render(
      <AccountTickets
        cancellingId={null}
        onShowCode={onShowCode}
        onCancel={onCancel}
        tickets={[confirmed]}
      />
    )
    fireEvent.click(screen.getByRole("button", { name: "Xem mã QR" }))
    expect(onShowCode).toHaveBeenCalledWith(confirmed)
    fireEvent.click(screen.getByRole("button", { name: "Hủy vé Bảo tàng Hàng không và Vũ trụ" }))
    expect(onCancel).toHaveBeenCalledWith(confirmed)
    rerender(
      <AccountTickets
        cancellingId="t1"
        onShowCode={onShowCode}
        onCancel={onCancel}
        tickets={[confirmed]}
      />
    )
    expect(
      screen.getByRole("button", { name: "Hủy vé Bảo tàng Hàng không và Vũ trụ" })
    ).toBeDisabled()
    rerender(
      <AccountTickets
        cancellingId={null}
        onShowCode={onShowCode}
        onCancel={onCancel}
        tickets={[
          ticket({ status: "cancelled" }),
          ticket({ id: "t9", status: "pending", code: null }),
        ]}
      />
    )
    expect(screen.queryByRole("button", { name: "Xem mã QR" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Hủy vé/ })).not.toBeInTheDocument()
    expect(screen.getByText("Đã hủy")).toBeInTheDocument()
    expect(screen.getByText("Chờ thanh toán")).toBeInTheDocument()
  })
})
