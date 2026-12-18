"use client"

import { useEffect } from "react"

const HIDDEN: Keyframe = { opacity: 0, transform: "translateY(14px)" }
const SHOWN: Keyframe = { opacity: 1, transform: "none" }
const EASE = "cubic-bezier(0.22, 0.65, 0.32, 1)"
const DURATION_MS = 300
const STAGGER_MS = 50

/** a `data-reveal="group"` block rises one child after another; any other block rises whole */
function partsOf(element: Element): Element[] {
  return element.getAttribute("data-reveal") === "group" ? [...element.children] : [element]
}

/**
 * Lets `[data-reveal]` blocks rise into place the first time they scroll into view.
 *
 * It works through the Web Animations API rather than classes or attributes, so it never
 * touches markup React is still hydrating. Content is never hidden before this runs: only
 * blocks still below the fold when first seen are held back, and anything already on screen
 * stays exactly as it rendered. One observer serves the whole site; a mutation observer
 * picks up streamed or client-routed content. Without IntersectionObserver or element
 * animations, or with reduced motion, nothing changes at all.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return
    if (typeof Element === "undefined" || typeof Element.prototype.animate !== "function") return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return

    const seen = new WeakSet<Element>()
    const held = new Map<Element, Animation[]>()

    const release = (element: Element, animate: boolean) => {
      const holds = held.get(element)
      if (!holds) return
      held.delete(element)
      observer.unobserve(element)
      for (const hold of holds) hold.cancel()
      if (!animate) return
      partsOf(element).forEach((part, index) => {
        part.animate([HIDDEN, SHOWN], {
          duration: DURATION_MS,
          delay: Math.min(index, 4) * STAGGER_MS,
          easing: EASE,
          fill: "backwards",
        })
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) release(entry.target, true)
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    )

    let frame = 0
    const scan = () => {
      frame = 0
      for (const element of document.querySelectorAll("[data-reveal]")) {
        if (seen.has(element)) continue
        seen.add(element)
        if (element.getBoundingClientRect().top < window.innerHeight) continue
        held.set(
          element,
          partsOf(element).map((part) =>
            part.animate([HIDDEN, HIDDEN], { duration: 1, fill: "forwards" })
          )
        )
        observer.observe(element)
      }
    }
    const queueScan = () => {
      if (!frame) frame = window.requestAnimationFrame(scan)
    }
    const releaseAll = () => {
      for (const element of [...held.keys()]) release(element, false)
    }

    scan()
    const mutations = new MutationObserver(queueScan)
    mutations.observe(document.body, { childList: true, subtree: true })
    window.addEventListener("beforeprint", releaseAll)

    return () => {
      mutations.disconnect()
      window.removeEventListener("beforeprint", releaseAll)
      if (frame) window.cancelAnimationFrame(frame)
      releaseAll()
      observer.disconnect()
    }
  }, [])

  return null
}
