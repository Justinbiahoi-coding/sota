// @vitest-environment jsdom
import type { ReactNode } from "react"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import DatVePage from "@/app/dat-ve/page"
import { ConfirmStep, MuseumStep } from "@/components/booking/booking-steps"
import { DEFAULT_MUSEUMS } from "@/lib/booking-utils"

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
    constructor(status: number, code: string, message: string) {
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

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  window.history.replaceState({}, "", "/dat-ve")
})

describe("Booking steps guards", () => {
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
  it("completes booking flow, disables step rail while submitting, and supports ICS + copy", async () => {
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
    const passNextBtn = screen.getByRole("button", { name: /Tiếp tục bước 02/i })
    expect(passNextBtn).not.toBeDisabled()
    fireEvent.click(passNextBtn)
    expect(await screen.findByText(/01 · Chọn nhanh 7 ngày tới/i)).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Chọn loại vé/i })).not.toBeDisabled()
    })
    fireEvent.click(screen.getByRole("button", { name: /Chọn loại vé/i }))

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

    const passCard = document.querySelector(".sota-pass")
    if (passCard) {
      fireEvent.pointerMove(passCard, { clientX: 30, clientY: 40 })
      fireEvent.pointerLeave(passCard)
    }

    const resetBtn = await screen.findByRole("button", { name: /Đặt thêm vé khác/i })
    fireEvent.click(resetBtn)
    expect(await screen.findByText(/Chọn bảo tàng điểm đến/i)).toBeInTheDocument()
  })
})
