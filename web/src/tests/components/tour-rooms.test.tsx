import ExplorePage from "@/app/kham-pha/page"
import HirshhornRoom from "@/app/tham-quan/hirshhorn/page"
import AmericanHistoryRoom from "@/app/tham-quan/lich-su-hoa-ky/page"
import AsianArtRoom from "@/app/tham-quan/nghe-thuat-chau-a/page"
import PortraitRoom from "@/app/tham-quan/phong-tranh-chan-dung/page"
import { MuseumGuide } from "@/components/museum/museum-guide"
import { museumVisits } from "@/lib/museum-visit"
import { clearPassport, recordVisit } from "@/lib/tour-passport"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const { stage } = vi.hoisted(() => ({
  stage: Object.fromEntries(
    [
      "load",
      "compare",
      "focus",
      "orbit",
      "zoom",
      "spin",
      "rake",
      "clay",
      "control",
      "reset",
      "dispose",
    ].map((name) => [name, vi.fn()])
  ),
}))

vi.mock("@/components/museum/tour/model-stage", () => ({ createModelStage: () => stage }))
vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt || "image"} />,
}))
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

beforeEach(() => {
  stage.load.mockResolvedValue(undefined)
  stage.compare.mockResolvedValue(undefined)
})

afterEach(() => {
  cleanup()
  clearPassport()
  window.history.replaceState({}, "", "/")
  vi.clearAllMocks()
  vi.useRealTimers()
})

async function openModel() {
  fireEvent.click(screen.getByRole("button", { name: "Mở mô hình 3D" }))
  await waitFor(() => expect(screen.getByRole("button", { name: "Phóng to" })).toBeEnabled())
}

describe("3D rooms", () => {
  it.each([
    [AmericanHistoryRoom, "Lịch sử Hoa Kỳ", 8],
    [PortraitRoom, "Phòng tranh Chân dung Quốc gia", 8],
    [HirshhornRoom, "Bảo tàng Hirshhorn", 5],
    [AsianArtRoom, "Nghệ thuật châu Á", 8],
  ])("opens room %# with its own collection", (Room, name, count) => {
    const { container } = render(<Room />)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Phòng hiện vật 3D")
    expect(screen.getByRole("link", { name })).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent(`1 / ${count} hiện vật`)
    expect(container.querySelector("canvas")).toBeNull()
  })

  it("keeps the model open on the next object and counts it in the passport", async () => {
    render(<AmericanHistoryRoom />)
    await openModel()
    expect(screen.getByText("Đã mở 1 / 8")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Hiện vật tiếp theo" }))
    expect(await screen.findByText("Đã mở 2 / 8")).toBeInTheDocument()
    expect(stage.load).toHaveBeenCalledTimes(2)
    expect(stage.dispose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Gợi ý bất kỳ" }))
    expect(await screen.findByText("Đã mở 3 / 8")).toBeInTheDocument()
  })

  it("opens the drawer, rakes the light and shows plain form", async () => {
    render(<AmericanHistoryRoom />)
    await openModel()
    fireEvent.change(screen.getByLabelText("Mở ngăn kéo"), { target: { value: "60" } })
    expect(stage.control).toHaveBeenCalledWith("drawer", 60)
    fireEvent.click(screen.getByRole("button", { name: "Ánh sáng xiên" }))
    fireEvent.change(screen.getByLabelText("Hướng đèn"), { target: { value: "90" } })
    expect(stage.rake).toHaveBeenLastCalledWith(true, Math.PI / 2)
    fireEvent.click(screen.getByRole("button", { name: "Chỉ xem hình khối" }))
    expect(stage.clay).toHaveBeenLastCalledWith(true)
  })

  it("walks through the points by hand and as a guided look", async () => {
    render(<AmericanHistoryRoom />)
    await openModel()
    fireEvent.click(screen.getByRole("button", { name: "Điểm 2: Ngăn kéo có khóa" }))
    expect(stage.focus).toHaveBeenLastCalledWith(1)
    fireEvent.click(screen.getByRole("button", { name: "Điểm tiếp theo" }))
    expect(stage.focus).toHaveBeenLastCalledWith(2)
    fireEvent.click(screen.getByRole("button", { name: "Đóng chú giải" }))
    expect(stage.reset).toHaveBeenCalled()
    vi.useFakeTimers()
    fireEvent.click(screen.getByRole("button", { name: "Dẫn xem 3 điểm" }))
    expect(stage.focus).toHaveBeenLastCalledWith(0)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000)
    })
    expect(stage.focus).toHaveBeenLastCalledWith(1)
    fireEvent.click(screen.getByRole("button", { name: "Tạm dừng dẫn xem" }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    expect(stage.focus).toHaveBeenLastCalledWith(1)
  })

  it("compares the two Lincoln masks and recovers when the second one fails", async () => {
    window.history.replaceState({}, "", "/tham-quan/phong-tranh-chan-dung#lincoln-1865")
    render(<PortraitRoom />)
    await screen.findByRole("heading", { level: 2, name: "Mặt nạ Lincoln, 1865" })
    await openModel()
    const compare = screen.getByRole("button", { name: "So với Mặt nạ Lincoln, 1860" })
    fireEvent.click(compare)
    expect(stage.compare).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "lincoln-1860" }),
      expect.anything()
    )
    fireEvent.click(compare)
    expect(stage.compare).toHaveBeenLastCalledWith(null, expect.anything())
    stage.compare.mockRejectedValueOnce(new Error("offline"))
    fireEvent.click(compare)
    await waitFor(() => expect(compare).toHaveAttribute("aria-pressed", "false"))
  })

  it("labels Hirshhorn studies as illustrations and offers material choices", async () => {
    window.history.replaceState({}, "", "/tham-quan/hirshhorn#matter")
    render(<HirshhornRoom />)
    await screen.findByRole("heading", { level: 2, name: "Một khối, bốn chất liệu" })
    expect(screen.getByText(/không phải bản quét hiện vật/)).toBeInTheDocument()
    await openModel()
    fireEvent.click(screen.getByRole("radio", { name: "Cẩm thạch" }))
    expect(stage.control).toHaveBeenCalledWith("matter", "marble")
    expect(screen.queryByRole("button", { name: "Ánh sáng xiên" })).not.toBeInTheDocument()
  })
})

describe("museum guide", () => {
  it.each(museumVisits)("gives practical help for $name", (museum) => {
    render(<MuseumGuide museum={museum} />)
    const guide = screen.getByRole("region", { name: "Cẩm nang tham quan" })
    expect(
      within(guide).getByRole("heading", { level: 3, name: "Không thể bỏ lỡ" })
    ).toBeInTheDocument()
    expect(within(guide).getByRole("region", { name: "Lộ trình 60 phút" })).toBeInTheDocument()
    expect(within(guide).getByRole("region", { name: "Lộ trình 120 phút" })).toBeInTheDocument()
    expect(within(guide).getByRole("heading", { name: /^Metro:/ })).toBeInTheDocument()
    expect(within(guide).getByRole("link", { name: "Kiểm tra trang chính thức" })).toHaveAttribute(
      "href",
      museum.official
    )
  })
})

describe("explore page", () => {
  it("links every building on the map and plans the day around the choices", async () => {
    render(<ExplorePage />)
    const map = screen.getByRole("group", { name: /Bản đồ sáu bảo tàng/ })
    expect(
      within(map)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"))
    ).toEqual(museumVisits.map(({ detail }) => detail))
    const planner = screen.getByRole("region", { name: "Một ngày trên National Mall" })
    expect(within(planner).getByRole("heading", { level: 3 })).toHaveTextContent("2 bảo tàng")
    fireEvent.click(
      within(planner).getByRole("checkbox", { name: "Phòng tranh Chân dung Quốc gia" })
    )
    fireEvent.click(within(planner).getByRole("checkbox", { name: "Lịch sử Hoa Kỳ" }))
    expect(within(planner).getByRole("checkbox", { name: "Bảo tàng Hirshhorn" })).toBeDisabled()
    expect(
      within(map).getByRole("link", { name: "Phòng tranh Chân dung Quốc gia, điểm số 4" })
    ).toBeInTheDocument()
    fireEvent.change(within(planner).getByLabelText("Mỗi bảo tàng"), { target: { value: "120" } })
    fireEvent.change(within(planner).getByLabelText("Bắt đầu"), { target: { value: "14:00" } })
    expect(within(planner).getAllByText(/Không kịp trước giờ đóng cửa/).length).toBeGreaterThan(0)
    fireEvent.change(within(planner).getByLabelText("Ngày đi"), { target: { value: "2026-12-25" } })
    expect(within(planner).getByText(/đóng cửa ngày 25.12/)).toBeInTheDocument()
  })

  it("copies the plan", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal("navigator", { ...window.navigator, clipboard: { writeText } })
    render(<ExplorePage />)
    fireEvent.click(screen.getByRole("button", { name: "Chép lịch trình" }))
    expect(await screen.findByRole("button", { name: "Đã chép lịch trình" })).toBeInTheDocument()
    expect(writeText.mock.calls[0][0]).toMatch(/^10:00–11:30 Lịch sử Tự nhiên/)
    vi.unstubAllGlobals()
  })

  it("shows six rooms and the stamps already earned", () => {
    for (const id of ["drum", "courtyard", "ring", "mobile", "matter"])
      recordVisit("hirshhorn", id, new Date(2026, 11, 17))
    render(<ExplorePage />)
    const rooms = screen.getByRole("region", { name: "Sáu phòng 3D" })
    expect(within(rooms).getAllByRole("listitem")).toHaveLength(6)
    expect(
      within(rooms).getByRole("img", { name: "Con dấu Bảo tàng Hirshhorn, ngày 17.12.2026" })
    ).toBeInTheDocument()
    fireEvent.click(within(rooms).getByRole("button", { name: "Xóa hộ chiếu" }))
    expect(
      within(rooms).getByRole("img", { name: "Chưa có con dấu Bảo tàng Hirshhorn" })
    ).toBeInTheDocument()
  })
})
