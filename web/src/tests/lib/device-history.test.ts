import {
  readDeviceOrders,
  readDeviceTickets,
  saveDeviceOrder,
  subscribeDeviceHistory,
} from "@/lib/device-history"
import { products } from "@/lib/mock-data"
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest"

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

it("reads valid legacy tickets, deduplicates them and skips damaged records", () => {
  const ticket = {
    code: "BK-1",
    museum: "Bảo tàng",
    date: "2026-12-22",
    time: "11:00-13:00",
    total: 0,
    demo: true,
  }
  localStorage.setItem(
    "sota_tickets",
    JSON.stringify([null, ticket, ticket, { ...ticket, code: "invalid", date: "2026-02-30" }])
  )
  expect(readDeviceTickets()).toEqual([{ ...ticket, adults: 1, children: 0 }])
  localStorage.setItem("sota_tickets", "{")
  expect(readDeviceTickets()).toEqual([])
})

it("stores a readable order once and notifies the device history view", () => {
  const update = vi.fn()
  const unsubscribe = subscribeDeviceHistory(update)
  const order = {
    id: "ORD-1",
    items: [{ productId: products[0].id, qty: 2 }],
    createdAt: "2026-12-13",
    total: 500,
    name: "Khách",
    address: "Mẫu",
    demo: true,
  }
  localStorage.setItem("sota_orders", JSON.stringify([null, order]))
  const valid = readDeviceOrders()[0]
  expect(valid.items[0].name).toBe(products[0].name)
  saveDeviceOrder(valid)
  expect(readDeviceOrders()).toHaveLength(1)
  expect(update).toHaveBeenCalledTimes(1)
  unsubscribe()
  window.dispatchEvent(new Event("storage"))
  expect(update).toHaveBeenCalledTimes(1)
})

it("preserves visitor counts for legacy totals and new child-only receipts", () => {
  const ticket = {
    museum: "Bảo tàng",
    date: "2026-12-22",
    time: "11:00-13:00",
    total: 0,
    demo: true,
  }
  localStorage.setItem(
    "sota_tickets",
    JSON.stringify([
      { ...ticket, code: "legacy", adults: 3, children: 1 },
      { ...ticket, code: "children", adults: 0, children: 2, version: 2 },
    ])
  )
  expect(readDeviceTickets()).toMatchObject([
    { adults: 2, children: 1 },
    { adults: 0, children: 2 },
  ])
})
