import DatVePage from "@/app/dat-ve/page"
import { ConfirmStep, MuseumStep, TierStep } from "@/components/booking/booking-steps"
import { ApiClientError } from "@/lib/api/client"
import {
  BOOKING_RESUME_PATH,
  BOOKING_SIGN_IN_PATH,
  readBookingDraft,
  saveBookingDraft,
} from "@/lib/booking-draft"
import { DEFAULT_MUSEUMS } from "@/lib/booking-utils"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}))

const museumsListMock = vi.fn()
const ticketTypesMock = vi.fn()
const ticketOrderCreateMock = vi.fn()

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt ?? "museum"} />,
}))

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string
    children: ReactNode
    className?: string
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

vi.mock("@/lib/api/client", async () => {
  class MockApiClientError extends Error {
    status: number
    code: string
    constructor(code: string, message: string, status: number) {
      super(message)
      this.status = status
      this.code = code
    }
  }
  return {
    ApiClientError: MockApiClientError,
    api: {
      museums: {
        list: (...args: unknown[]) => museumsListMock(...args),
        ticketTypes: (...args: unknown[]) => ticketTypesMock(...args),
      },
      ticketOrders: {
        create: (...args: unknown[]) => ticketOrderCreateMock(...args),
      },
    },
  }
})

beforeEach(() => {
  vi.setSystemTime(new Date("2026-12-21T15:00:00Z"))
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
  vi.useRealTimers()
  sessionStorage.clear()
  localStorage.clear()
  window.history.replaceState({}, "", "/dat-ve")
})

describe("Booking steps guards", () => {
  it("shows a scoped sign-in link and lets visitors adjust a ticket quantity", () => {
    const changeQuantity = vi.fn()
    render(
      <TierStep
        tiers={[{ id: "adult", name: "Vé người lớn", price: 0 }]}
        quantities={{ adult: 1 }}
        hasMuseumId
        totalTickets={1}
        submitting={false}
        error="Vui lòng đăng nhập"
        formatTicketPrice={() => "Miễn phí"}
        onChangeQuantity={changeQuantity}
        onBack={vi.fn()}
        onConfirm={vi.fn()}
      />
    )
    fireEvent.click(screen.getByRole("button", { name: "Giảm Vé người lớn" }))
    fireEvent.click(screen.getByRole("button", { name: "Tăng Vé người lớn" }))
    expect(changeQuantity.mock.calls).toEqual([
      ["adult", 0],
      ["adult", 2],
    ])
    expect(within(screen.getByRole("alert")).getByRole("link")).toHaveAttribute(
      "href",
      BOOKING_SIGN_IN_PATH
    )
  })

  it("blocks invalid museum selection on step 0", () => {
    const onNext = vi.fn()
    render(
      <MuseumStep
        options={DEFAULT_MUSEUMS}
        loading={false}
        selection="non-existent-slug"
        onSelect={vi.fn()}
        onNext={onNext}
      />
    )
    const nextBtn = screen.getByRole("button", { name: /Chọn ngày và giờ/i })
    expect(nextBtn).toBeDisabled()
  })

  it("shows profile QR reminder only for live API tickets", () => {
    const { rerender } = render(
      <ConfirmStep receipt={{ code: "BK-DEMO", total: 0, demo: true }} onReset={vi.fn()} />
    )
    expect(screen.getByText(/Vé thử nghiệm chỉ lưu cục bộ/i)).toBeInTheDocument()
    expect(screen.queryByText(/Hồ sơ cá nhân/i)).not.toBeInTheDocument()

    rerender(
      <ConfirmStep
        receipt={{ code: "BK-LIVE1", invoice: "TKT-001", total: 0, demo: false }}
        onReset={vi.fn()}
      />
    )
    expect(screen.getByText(/trang Hồ sơ cá nhân/i)).toBeInTheDocument()
  })
})

describe("DatVePage end-to-end flow", () => {
  it("selects the museum from a booking link and enables the next step", async () => {
    window.history.replaceState({}, "", "/dat-ve?mode=demo&museum=hang-khong-vu-tru")
    museumsListMock.mockResolvedValue({ data: [] })
    render(<DatVePage />)
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Bảo tàng Hàng không và Vũ trụ/i })
      ).toHaveAttribute("aria-pressed", "true")
      expect(
        within(screen.getByRole("complementary")).getByRole("button", { name: "Chọn ngày và giờ" })
      ).toBeEnabled()
    })
  })

  function useApiMuseum() {
    museumsListMock.mockResolvedValue({
      data: [
        {
          id: "mus-nhm",
          name: "National Museum of Natural History",
          slug: "national-museum-of-natural-history",
          description: null,
          address: "10th St. & Constitution Ave. NW",
          city: "Washington, D.C.",
          cover_image_path: null,
          status: "published",
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      ],
    })
    ticketTypesMock.mockResolvedValue({
      data: [
        {
          id: "tier-adult",
          museum_id: "mus-nhm",
          name: "Vé vào cổng miễn phí",
          description: null,
          price: "0",
          currency: "VND",
          is_available: true,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      ],
    })
  }

  async function chooseVisitDate() {
    fireEvent.click(await screen.findByRole("button", { name: /11:00-13:00/ }))
    fireEvent.click(
      within(screen.getByRole("complementary")).getByRole("button", { name: /Chọn loại vé/i })
    )
    await screen.findByText("Chọn loại vé & số lượng")
  }

  it("completes booking flow, disables step rail while submitting, and supports ICS + copy", async () => {
    window.history.replaceState({}, "", "/dat-ve?mode=demo")
    useApiMuseum()

    let resolveCreate: ((value: unknown) => void) | undefined
    ticketOrderCreateMock.mockImplementation(
      () =>
        new Promise((res) => {
          resolveCreate = res
        })
    )

    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    })
    URL.createObjectURL = vi.fn(() => "blob:mock-ics")
    URL.revokeObjectURL = vi.fn()

    render(<DatVePage />)

    const nhmCard = await screen.findByRole("button", { name: /Bảo tàng Lịch sử Tự nhiên/i })
    fireEvent.click(nhmCard)

    // Both step action and sticky pass quick action advance step cleanly
    const passNextBtn = within(screen.getByRole("complementary")).getByRole("button", {
      name: "Chọn ngày và giờ",
    })
    expect(passNextBtn).not.toBeDisabled()
    fireEvent.click(passNextBtn)
    expect(await screen.findByText(/Chọn nhanh trong 7 ngày tới/i)).toBeInTheDocument()

    await chooseVisitDate()

    expect(await screen.findByText("Vé vào cổng miễn phí")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /Xác nhận đặt vé/i }))

    // While submitting, progress rail step 0 button must stay disabled
    const railStep1 = screen.getByRole("button", { name: /Bảo tàng$/i })
    expect(railStep1).toBeDisabled()

    resolveCreate?.({
      data: {
        order: { entry_code: "BK-998877", total_amount: "0" },
        invoice: { invoice_number: "TKT-2026-009" },
      },
    })

    expect(await screen.findByText("BK-998877")).toBeInTheDocument()
    expect(screen.getByText("TKT-2026-009")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Sao chép mã/i }))
    expect(await screen.findByText(/Đã sao chép/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Lưu vào Lịch/i }))
    expect(URL.createObjectURL).toHaveBeenCalled()

    const resetBtn = await screen.findByRole("button", { name: /Đặt thêm vé khác/i })
    fireEvent.click(resetBtn)
    expect(await screen.findByText(/Chọn bảo tàng điểm đến/i)).toBeInTheDocument()
  })

  it("restores the complete selection after the sign-in redirect", async () => {
    useApiMuseum()
    ticketOrderCreateMock.mockRejectedValueOnce(new ApiClientError("unauthorized", "Sign in", 401))
    window.history.replaceState({}, "", "/dat-ve?mode=demo&museum=lich-su-tu-nhien")
    const { unmount } = render(<DatVePage />)
    const advance = within(screen.getByRole("complementary")).getByRole("button", {
      name: "Chọn ngày và giờ",
    })
    await waitFor(() => expect(advance).toBeEnabled())
    fireEvent.click(advance)
    await chooseVisitDate()
    fireEvent.click(await screen.findByRole("button", { name: "Tăng Vé vào cổng miễn phí" }))
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận đặt vé" }))
    expect(await screen.findByRole("link", { name: /Đăng nhập ngay/ })).toHaveAttribute(
      "href",
      BOOKING_SIGN_IN_PATH
    )
    expect(readBookingDraft()).toEqual({
      museum: "lich-su-tu-nhien",
      date: "2026-12-21",
      slot: "11:00-13:00",
      quantities: { "tier-adult": 2 },
    })

    unmount()
    window.history.replaceState({}, "", BOOKING_RESUME_PATH)
    render(<DatVePage />)
    expect(await screen.findByText(/Đã khôi phục lựa chọn/)).toBeInTheDocument()
    expect(await screen.findByRole("button", { name: "Xác nhận đặt vé" })).toBeEnabled()
    expect(within(screen.getByRole("complementary")).getByText("2 khách")).toBeInTheDocument()
    expect(ticketOrderCreateMock).toHaveBeenCalledTimes(1)
  })

  it("sends stale drafts back to the schedule with an explanation", async () => {
    useApiMuseum()
    saveBookingDraft({
      museum: "lich-su-tu-nhien",
      date: "2026-12-25",
      slot: "11:00-13:00",
      quantities: { "tier-adult": 2 },
    })
    window.history.replaceState({}, "", BOOKING_RESUME_PATH)
    render(<DatVePage />)
    expect(
      await screen.findByText(/Ngày, khung giờ hoặc loại vé trước đó đã thay đổi/)
    ).toBeInTheDocument()
    expect(await screen.findByText(/Bảo tàng đóng cửa ngày 25\/12/)).toBeInTheDocument()
    expect(
      within(screen.getByRole("complementary")).getByRole("button", { name: "Chọn loại vé" })
    ).toBeDisabled()
    expect(ticketOrderCreateMock).not.toHaveBeenCalled()
  })

  it("offers retry for a failed tier request and allows a local sample if the catalogue is empty", async () => {
    useApiMuseum()
    ticketTypesMock
      .mockReset()
      .mockRejectedValueOnce(new Error("service unavailable"))
      .mockResolvedValueOnce({ data: [] })
    window.history.replaceState({}, "", "/dat-ve?mode=demo&museum=lich-su-tu-nhien")
    render(<DatVePage />)
    const advance = within(screen.getByRole("complementary")).getByRole("button", {
      name: "Chọn ngày và giờ",
    })
    await waitFor(() => expect(advance).toBeEnabled())
    fireEvent.click(advance)
    fireEvent.click(await screen.findByRole("button", { name: "Thử lại" }))
    expect(await screen.findByText(/SOTA sẽ dùng vé mẫu/)).toBeInTheDocument()
    await chooseVisitDate()
    fireEvent.click(await screen.findByRole("button", { name: "Xác nhận đặt vé" }))
    expect(await screen.findByText("Vé thử nghiệm đã sẵn sàng.")).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem("sota_tickets") ?? "[]")).toHaveLength(1)
    expect(ticketOrderCreateMock).not.toHaveBeenCalled()
  })
})
