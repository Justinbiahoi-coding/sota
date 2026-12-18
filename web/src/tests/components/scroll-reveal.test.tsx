import { ScrollReveal } from "@/components/site/scroll-reveal"
// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react"
import { StrictMode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

type Callback = (entries: Array<{ isIntersecting: boolean; target: Element }>) => void
type Call = {
  element: Element
  keyframes: Keyframe[]
  options: KeyframeAnimationOptions
  cancel: () => void
}

const observers: Array<{ callback: Callback; observed: Set<Element> }> = []
let calls: Call[] = []

class FakeIntersectionObserver {
  observed = new Set<Element>()
  constructor(public callback: Callback) {
    observers.push(this)
  }
  observe(element: Element) {
    this.observed.add(element)
  }
  unobserve(element: Element) {
    this.observed.delete(element)
  }
  disconnect() {
    this.observed.clear()
  }
}

function block(top: number, kind = "", children = 0) {
  const element = document.createElement("div")
  element.setAttribute("data-reveal", kind)
  for (let i = 0; i < children; i += 1) element.append(document.createElement("span"))
  element.getBoundingClientRect = () => ({ top }) as DOMRect
  document.body.append(element)
  return element
}

const holds = (element: Element) =>
  calls.filter((call) => call.element === element && call.options.fill === "forwards")
const rises = (element: Element) =>
  calls.filter((call) => call.element === element && call.options.fill === "backwards")

beforeEach(() => {
  observers.length = 0
  calls = []
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver)
  Element.prototype.animate = function animate(
    keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
    options?: number | KeyframeAnimationOptions
  ) {
    const call = {
      element: this,
      keyframes: keyframes as Keyframe[],
      options: options as KeyframeAnimationOptions,
      cancel: vi.fn(),
    }
    calls.push(call)
    return call as unknown as Animation
  }
})

afterEach(() => {
  cleanup()
  document.body.innerHTML = ""
  vi.unstubAllGlobals()
  // biome-ignore lint/performance/noDelete: restore jsdom, which has no element animations
  delete (Element.prototype as Partial<Element>).animate
})

describe("ScrollReveal", () => {
  it("leaves blocks on screen alone and holds back the ones below the fold", () => {
    const visible = block(100)
    const below = block(5000)
    render(<ScrollReveal />)

    expect(holds(visible)).toHaveLength(0)
    expect(holds(below)).toHaveLength(1)
    expect(holds(below)[0].keyframes[0]).toMatchObject({ opacity: 0 })
    expect(observers[0].observed.has(below)).toBe(true)
    expect(observers[0].observed.has(visible)).toBe(false)
    // nothing on the element itself changes, so hydration never sees a difference
    expect(below.getAttributeNames()).toEqual(["data-reveal"])
  })

  it("lets a block rise once it scrolls in, children of a group one after another", () => {
    const group = block(5000, "group", 6)
    render(<ScrollReveal />)
    const [first, second, , , , sixth] = [...group.children]
    expect(holds(first)).toHaveLength(1)

    act(() => observers[0].callback([{ isIntersecting: false, target: group }]))
    expect(rises(first)).toHaveLength(0)

    act(() => observers[0].callback([{ isIntersecting: true, target: group }]))
    expect(holds(first)[0].cancel).toHaveBeenCalled()
    expect(rises(first)[0].options.delay).toBe(0)
    expect(rises(second)[0].options.delay).toBe(50)
    expect(rises(sixth)[0].options.delay).toBe(200)
    expect(rises(first)[0].keyframes.at(-1)).toMatchObject({ opacity: 1 })
    expect(observers[0].observed.has(group)).toBe(false)
  })

  it("picks up blocks that arrive after the first render, once each", async () => {
    render(<ScrollReveal />)
    const late = block(5000)
    await vi.waitFor(() => expect(holds(late)).toHaveLength(1))
    document.body.append(document.createElement("p"))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(holds(late)).toHaveLength(1)
  })

  it("survives React's development double mount", () => {
    const below = block(5000)
    render(
      <StrictMode>
        <ScrollReveal />
      </StrictMode>
    )
    expect(observers.at(-1)?.observed.has(below)).toBe(true)
    expect(holds(below).filter((hold) => !vi.mocked(hold.cancel).mock.calls.length)).toHaveLength(1)
  })

  it("shows everything before printing and when it unmounts, without animating", () => {
    const printed = block(5000)
    const view = render(<ScrollReveal />)

    act(() => {
      window.dispatchEvent(new Event("beforeprint"))
    })
    expect(holds(printed)[0].cancel).toHaveBeenCalled()
    expect(rises(printed)).toHaveLength(0)

    const later = block(6000)
    view.rerender(<ScrollReveal key="again" />)
    expect(holds(later).length).toBeGreaterThan(0)
    view.unmount()
    for (const hold of holds(later)) expect(hold.cancel).toHaveBeenCalled()
    expect(rises(later)).toHaveLength(0)
  })

  it("does nothing under reduced motion or without the browser APIs it needs", () => {
    const below = block(5000)
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }))
    render(<ScrollReveal />).unmount()
    expect(calls).toHaveLength(0)

    vi.unstubAllGlobals()
    vi.stubGlobal("IntersectionObserver", undefined)
    render(<ScrollReveal />).unmount()
    expect(calls).toHaveLength(0)

    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver)
    // biome-ignore lint/performance/noDelete: simulate a browser without element animations
    delete (Element.prototype as Partial<Element>).animate
    render(<ScrollReveal />)
    expect(observers).toHaveLength(0)
    expect(below.getAttributeNames()).toEqual(["data-reveal"])
  })
})
