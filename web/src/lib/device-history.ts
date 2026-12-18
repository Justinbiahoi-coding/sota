import type { CartItem } from "@/lib/cart-context"
import { restoreCart } from "@/lib/cart-storage"
import { isVisitDate } from "@/lib/visit-schedule"

export type DeviceTicket = {
  code: string
  museum: string
  date: string
  time: string
  adults: number
  children: number
  total: number
  demo: true
}
export type DeviceOrder = {
  id: string
  items: CartItem[]
  total: number
  name: string
  address: string
  createdAt: string
  demo: true
}
const changedEvent = "sota-device-history"

function readRows(key: string): unknown[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]")
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function validMoney(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
}

export function readDeviceTickets(): DeviceTicket[] {
  const result = new Map<string, DeviceTicket>()
  for (const value of readRows("sota_tickets")) {
    const row = value as (Partial<DeviceTicket> & { version?: number }) | null
    if (
      !row ||
      row.demo !== true ||
      typeof row.code !== "string" ||
      !row.code ||
      typeof row.museum !== "string" ||
      typeof row.date !== "string" ||
      !isVisitDate(row.date) ||
      typeof row.time !== "string" ||
      !row.time ||
      !validMoney(row.total)
    )
      continue
    const children = Number.isSafeInteger(row.children) && row.children! >= 0 ? row.children! : 0
    const savedAdults = Number.isSafeInteger(row.adults) && row.adults! >= 0 ? row.adults! : 1
    // Older booking receipts stored the total visitor count in the adults field.
    const adults = row.version === 2 ? savedAdults : Math.max(0, savedAdults - children)
    result.set(row.code, {
      code: row.code,
      museum: row.museum,
      date: row.date,
      time: row.time,
      total: row.total,
      adults: adults + children > 0 ? adults : 1,
      children,
      demo: true,
    })
  }
  return [...result.values()]
}

export function readDeviceOrders(): DeviceOrder[] {
  const result = new Map<string, DeviceOrder>()
  for (const value of readRows("sota_orders")) {
    const row = value as Partial<DeviceOrder> | null
    if (
      !row ||
      row.demo !== true ||
      typeof row.id !== "string" ||
      !row.id ||
      !validMoney(row.total) ||
      typeof row.createdAt !== "string" ||
      !Number.isFinite(Date.parse(row.createdAt))
    )
      continue
    const { items } = restoreCart(JSON.stringify(row.items))
    if (!items.length) continue
    result.set(row.id, {
      id: row.id,
      items,
      total: row.total,
      createdAt: row.createdAt,
      name: typeof row.name === "string" ? row.name : "",
      address: typeof row.address === "string" ? row.address : "",
      demo: true,
    })
  }
  return [...result.values()]
}

export function saveDeviceOrder(order: DeviceOrder) {
  const existing = readDeviceOrders().filter(({ id }) => id !== order.id)
  localStorage.setItem("sota_orders", JSON.stringify([...existing, order]))
  window.dispatchEvent(new Event(changedEvent))
}

export function subscribeDeviceHistory(update: () => void) {
  window.addEventListener("storage", update)
  window.addEventListener(changedEvent, update)
  return () => {
    window.removeEventListener("storage", update)
    window.removeEventListener(changedEvent, update)
  }
}
