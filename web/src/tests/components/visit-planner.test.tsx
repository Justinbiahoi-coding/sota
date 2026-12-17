import { VisitPlanner } from "@/components/booking/visit-planner"
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}))

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it("provides the official timed-entry path, no-pass guidance and date-specific hours", async () => {
  vi.setSystemTime(new Date("2026-12-21T15:00Z"))
  render(<VisitPlanner initialMuseum="hang-khong-vu-tru" />)
  expect(screen.getByRole("link", { name: "Lấy vé miễn phí trên Smithsonian" })).toHaveAttribute(
    "href",
    "https://airandspace.si.edu/visit/museum-dc"
  )
  const date = screen.getByLabelText(/Ngày tham quan/)
  await waitFor(() => expect(date).toHaveValue("2026-12-21"))
  fireEvent.change(date, { target: { value: "2026-12-25" } })
  expect(screen.getByRole("status")).toHaveTextContent("Đóng cửa ngày 25/12")
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "lich-su-tu-nhien" } })
  expect(screen.getByText("Miễn phí · Không cần vé")).toBeInTheDocument()
  expect(screen.getByRole("link", { name: "Xem hướng dẫn tham quan" })).toHaveAttribute(
    "href",
    "https://naturalhistory.si.edu/visit"
  )
  expect(screen.getByRole("link", { name: "Thử quy trình đặt vé" })).toHaveAttribute(
    "href",
    "/dat-ve?mode=demo&museum=lich-su-tu-nhien"
  )
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "hirshhorn" } })
  fireEvent.change(date, { target: { value: "2026-12-21" } })
  expect(screen.getByRole("status")).toHaveTextContent("12:00–17:30")
  fireEvent.change(date, { target: { value: "2026-12-20" } })
  expect(screen.getByRole("status")).toHaveTextContent("Vui lòng chọn ngày hôm nay")
})
