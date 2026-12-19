import { HallInvite } from "@/components/museum/hall/hall-invite"
import { SHOP_STOP, bays, mainStop, stops } from "@/components/museum/hall/hall-plan"
import type { HallEvents } from "@/components/museum/hall/hall-stage"
import { MuseumHall } from "@/components/museum/hall/museum-hall"
import { NAV, isNavCurrent } from "@/components/site/nav"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
// @vitest-environment jsdom
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const hall = vi.hoisted(() => ({
  events: undefined as HallEvents | undefined,
  fail: false,
  stage: { walkTo: vi.fn(), hold: vi.fn(), dispose: vi.fn() },
}))

vi.mock("@/components/museum/hall/hall-stage", () => ({
  createHallStage: (_host: HTMLElement, _keyboard: HTMLElement, events: HallEvents) => {
    if (hall.fail) throw new Error("no WebGL")
    hall.events = events
    return hall.stage
  },
}))

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => <span role="img" aria-label={alt || "image"} />,
}))

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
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
        this.dispatchEvent(new Event("close"))
      },
    },
  })
})

afterEach(() => {
  cleanup()
  hall.events = undefined
  hall.fail = false
  vi.clearAllMocks()
})

async function enter() {
  render(<MuseumHall />)
  fireEvent.click(screen.getByRole("button", { name: "Vào sảnh 3D" }))
  const dialog = screen.getByRole("dialog", { name: "Sảnh Sota 3D" })
  await waitFor(() => expect(dialog).toHaveAttribute("data-status", "ready"))
  return dialog
}

describe("MuseumHall", () => {
  it("lists every work by museum before anyone walks in", () => {
    render(<MuseumHall />)
    expect(screen.getByRole("heading", { level: 1, name: "Sảnh Sota" })).toBeInTheDocument()
    const list = screen.getByRole("region", { name: "Trong sảnh có gì" })
    for (const bay of bays) {
      const heading = within(list).getByRole("heading", { level: 3, name: bay.name })
      const room = heading.closest("li") as HTMLElement
      expect(within(room).getByRole("link", { name: "Phòng hiện vật 3D" })).toHaveAttribute(
        "href",
        bay.tour
      )
      expect(within(room).getByRole("link", { name: "Trang bảo tàng" })).toHaveAttribute(
        "href",
        bay.detail
      )
    }
    for (const work of stops.filter(({ bay }) => bay >= 0))
      expect(within(list).getByText(work.name)).toBeInTheDocument()
    expect(
      within(list).getByText("Thứ tự dưới đây cũng là thứ tự bạn gặp khi đi từ cửa vào.")
    ).toBeInTheDocument()
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open")
  })

  it("opens the hall, explains the controls and starts in the nave", async () => {
    const dialog = await enter()
    expect(dialog).toHaveAttribute("open")
    expect(within(dialog).getByText("Sảnh chính")).toBeInTheDocument()
    expect(within(dialog).getByRole("heading", { name: "Cách đi lại" })).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole("button", { name: "Bắt đầu đi" }))
    expect(within(dialog).queryByRole("heading", { name: "Cách đi lại" })).not.toBeInTheDocument()
    const help = within(dialog).getByRole("button", { name: "Cách đi lại" })
    expect(help).toHaveAttribute("aria-pressed", "false")
    fireEvent.click(help)
    expect(within(dialog).getByRole("heading", { name: "Cách đi lại" })).toBeInTheDocument()
  })

  it("walks to the next and the previous work", async () => {
    const dialog = await enter()
    fireEvent.click(within(dialog).getByRole("button", { name: "Hiện vật tiếp" }))
    expect(hall.stage.walkTo).toHaveBeenLastCalledWith(stops[0].id)
    expect(within(dialog).queryByRole("heading", { name: "Cách đi lại" })).not.toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole("button", { name: "Hiện vật tiếp" }))
    expect(hall.stage.walkTo).toHaveBeenLastCalledWith(stops[1].id)
    fireEvent.click(within(dialog).getByRole("button", { name: "Hiện vật trước" }))
    expect(hall.stage.walkTo).toHaveBeenLastCalledWith(stops[0].id)
    fireEvent.click(within(dialog).getByRole("button", { name: "Hiện vật trước" }))
    expect(hall.stage.walkTo).toHaveBeenLastCalledWith(SHOP_STOP)
  })

  it("goes back to the shop door when the first step is backwards", async () => {
    const dialog = await enter()
    fireEvent.click(within(dialog).getByRole("button", { name: "Hiện vật trước" }))
    expect(hall.stage.walkTo).toHaveBeenLastCalledWith(SHOP_STOP)
  })

  it("shows the label of the work in view and counts what was seen", async () => {
    const dialog = await enter()
    const work = stops.find(({ model }) => model) ?? stops[0]
    const bay = bays[work.bay]
    act(() => {
      hall.events?.onArea(work.bay)
      hall.events?.onFocus(work.id)
    })
    const label = within(dialog).getByRole("complementary")
    expect(within(label).getByRole("heading", { name: work.name })).toBeInTheDocument()
    expect(within(label).getByText(work.text)).toBeInTheDocument()
    expect(within(label).getByRole("link", { name: "Xoay hiện vật này 3D" })).toHaveAttribute(
      "href",
      `${bay.tour}#${work.model}`
    )
    expect(within(label).getByRole("link", { name: "Trang bảo tàng" })).toHaveAttribute(
      "href",
      bay.detail
    )
    expect(dialog.querySelector(".sota-hall__seen")?.textContent).toBe("Đã xem 1 / 18")
    expect(within(dialog).getByRole("button", { name: bay.name })).toHaveAttribute(
      "aria-pressed",
      "true"
    )

    // Looking at the same work twice does not count twice; looking away hides the label.
    act(() => hall.events?.onFocus(null))
    expect(within(dialog).queryByRole("complementary")).not.toBeInTheDocument()
    act(() => hall.events?.onFocus(work.id))
    expect(dialog.querySelector(".sota-hall__seen")?.textContent).toBe("Đã xem 1 / 18")
    expect(screen.getByText("Bạn đã dừng trước 1 / 18 hiện vật.")).toBeInTheDocument()

    // The next step continues from the work in view.
    fireEvent.click(within(dialog).getByRole("button", { name: "Hiện vật tiếp" }))
    expect(hall.stage.walkTo).toHaveBeenLastCalledWith(stops[stops.indexOf(work) + 1].id)
  })

  it("offers the room instead of a single object when the work has no model", async () => {
    const dialog = await enter()
    const work = stops.find(({ model, bay }) => !model && bay >= 0)
    if (!work) throw new Error("every work has a model")
    act(() => hall.events?.onFocus(work.id))
    expect(within(dialog).getByRole("link", { name: "Vào phòng hiện vật 3D" })).toHaveAttribute(
      "href",
      bays[work.bay].tour
    )
  })

  it("sends visitors to the shop at the end of the hall without counting it as a work", async () => {
    const dialog = await enter()
    act(() => hall.events?.onFocus(SHOP_STOP))
    const label = within(dialog).getByRole("complementary")
    expect(within(label).getByRole("heading", { name: "Cửa hàng lưu niệm" })).toBeInTheDocument()
    expect(within(label).getByRole("link", { name: "Ghé cửa hàng" })).toHaveAttribute(
      "href",
      "/cua-hang"
    )
    expect(dialog.querySelector(".sota-hall__seen")?.textContent).toBe("Đã xem 0 / 18")
  })

  it("walks to a museum bay from its button", async () => {
    const dialog = await enter()
    const group = within(dialog).getByRole("group", { name: "Đi tới gian của bảo tàng" })
    expect(within(group).getAllByRole("button")).toHaveLength(bays.length)
    fireEvent.click(within(group).getByRole("button", { name: bays[3].name }))
    expect(hall.stage.walkTo).toHaveBeenLastCalledWith(mainStop(3)?.id)
  })

  it("moves the marker on the map as the visitor walks", async () => {
    const dialog = await enter()
    const marker = dialog.querySelector(".sota-hall__map g") as SVGGElement
    const before = marker.getAttribute("transform")
    act(() => hall.events?.onMove(-8, -5.5, Math.PI / 2))
    expect(marker.getAttribute("transform")).not.toBe(before)
    expect(marker.getAttribute("transform")).toBe("translate(2.50 25.50) rotate(-90.0)")
  })

  it("walks forward only while the button is held", async () => {
    const dialog = await enter()
    const button = within(dialog).getByRole("button", { name: "Giữ để đi tới" })
    fireEvent.pointerDown(button)
    expect(hall.stage.hold).toHaveBeenLastCalledWith(1)
    fireEvent.pointerUp(button)
    expect(hall.stage.hold).toHaveBeenLastCalledWith(0)
    fireEvent.pointerDown(button)
    fireEvent.pointerLeave(button)
    expect(hall.stage.hold).toHaveBeenLastCalledWith(0)
    fireEvent.pointerCancel(button)
    expect(hall.stage.hold).toHaveBeenCalledTimes(5)
    expect(fireEvent.contextMenu(button)).toBe(false)
  })

  it("clears the hall away on leaving and can be entered again", async () => {
    const dialog = await enter()
    fireEvent.click(within(dialog).getByRole("button", { name: "Rời sảnh" }))
    expect(dialog).not.toHaveAttribute("open")
    expect(hall.stage.dispose).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole("button", { name: "Vào sảnh 3D" }))
    await waitFor(() => expect(dialog).toHaveAttribute("data-status", "ready"))
    expect(dialog).toHaveAttribute("open")
  })

  it("also clears the hall away when the dialog is closed with Escape", async () => {
    const dialog = (await enter()) as HTMLDialogElement
    act(() => dialog.close())
    expect(hall.stage.dispose).toHaveBeenCalledTimes(1)
  })

  it("points to the list when the device cannot draw the hall", async () => {
    hall.fail = true
    render(<MuseumHall />)
    fireEvent.click(screen.getByRole("button", { name: "Vào sảnh 3D" }))
    const dialog = screen.getByRole("dialog", { name: "Sảnh Sota 3D" })
    await waitFor(() => expect(dialog).toHaveAttribute("data-status", "failed"))
    expect(within(dialog).getByRole("alert")).toHaveTextContent(
      "Thiết bị này không dựng được sảnh 3D."
    )
    expect(within(dialog).queryByRole("button", { name: "Hiện vật tiếp" })).not.toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole("button", { name: "Về danh sách" }))
    expect(dialog).not.toHaveAttribute("open")
  })

  it("falls back to the list when the graphics context is lost mid-visit", async () => {
    const dialog = await enter()
    act(() => hall.events?.onLost())
    expect(dialog).toHaveAttribute("data-status", "failed")
    expect(within(dialog).getByRole("alert")).toBeInTheDocument()
  })

  it("leans the gallery wall toward the pointer", () => {
    render(<MuseumHall />)
    const intro = screen.getByRole("region", { name: "Sảnh Sota" })
    intro.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 200,
      height: 100,
      right: 200,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON() {},
    })
    fireEvent.pointerMove(intro, { clientX: 150, pointerType: "touch" })
    expect(intro.style.getPropertyValue("--lean")).toBe("")
    fireEvent.pointerMove(intro, { clientX: 150, pointerType: "mouse" })
    expect(intro.style.getPropertyValue("--lean")).toBe("0.500")
  })
})

describe("ways into the hall", () => {
  it("invites visitors from other pages", () => {
    render(<HallInvite />)
    const invite = screen.getByRole("region", { name: "Đi bộ qua cả sáu bảo tàng" })
    expect(within(invite).getByRole("link", { name: "Vào sảnh 3D" })).toHaveAttribute(
      "href",
      "/tham-quan"
    )
    expect(
      within(invite).getByText(/treo 18 hiện vật nổi tiếng nhất trong 6 gian/)
    ).toBeInTheDocument()
  })

  it("sits under exploring the museums instead of taking a place in the main menu", () => {
    expect(NAV.map(({ href }) => String(href))).not.toContain("/tham-quan")
    expect(isNavCurrent("/tham-quan", "/kham-pha")).toBe(true)
    expect(isNavCurrent("/tham-quan/hirshhorn", "/kham-pha")).toBe(true)
    expect(isNavCurrent("/tham-quan", "/cua-hang")).toBe(false)
  })
})
