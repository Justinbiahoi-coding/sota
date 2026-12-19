"use client"

import { restoreCart } from "@/lib/cart-storage"
import type React from "react"
import { createContext, useCallback, useContext, useEffect, useState } from "react"

export type CartItem = {
  productId: string
  name: string
  price: number // cents or VND
  image: string
  qty: number
  museumSlug?: string
  inventory?: number
}

type CartContextValue = {
  items: CartItem[]
  totalQty: number
  totalCents: number
  hydrated: boolean
  recoveryNotice: string
  dismissRecoveryNotice: () => void
  addItem: (item: Omit<CartItem, "qty">, quantity?: number) => void
  removeItem: (productId: string) => void
  removeItems: (productIds: string[]) => void
  updateQty: (productId: string, qty: number) => void
  applyProductSnapshot: (productId: string, snapshot: { price: number; inventory: number }) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = "sota_cart"

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [recoveryNotice, setRecoveryNotice] = useState("")

  // Hydrate from localStorage once on client
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        const restored = restoreCart(raw)
        // keep anything added in the moment before the saved cart finished loading
        setItems((early) => {
          const merged = [...restored.items]
          for (const item of early) {
            const index = merged.findIndex(({ productId }) => productId === item.productId)
            if (index >= 0) {
              merged[index] = {
                ...merged[index],
                qty: Math.min(merged[index].qty + item.qty, item.inventory ?? 999, 999),
              }
            } else {
              merged.push(item)
            }
          }
          return merged
        })
        if (restored.recovered) {
          setRecoveryNotice(
            restored.items.length
              ? "Đã khôi phục các vật phẩm hợp lệ. Một số dữ liệu giỏ cũ đã được sửa hoặc bỏ qua."
              : "Giỏ cũ không còn dữ liệu hợp lệ. Bạn có thể chọn lại vật phẩm từ cửa hàng."
          )
          if (raw) localStorage.setItem("sota_cart_recovery_backup", raw)
        }
      } catch {
        setRecoveryNotice(
          "Trình duyệt chưa cho phép lưu giỏ. Giỏ hiện tại vẫn dùng được trong phiên này."
        )
      }
      setHydrated(true)
    })
  }, [])

  // Another tab changed the cart: adopt its copy so this tab never writes a stale cart over it
  useEffect(() => {
    function syncFromOtherTab(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return
      setItems(restoreCart(event.newValue).items)
    }
    window.addEventListener("storage", syncFromOtherTab)
    return () => window.removeEventListener("storage", syncFromOtherTab)
  }, [])

  // Persist on every change only after initial hydration completes
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {}
  }, [items, hydrated])

  const addItem = useCallback((item: Omit<CartItem, "qty">, quantity = 1) => {
    if (!Number.isSafeInteger(quantity) || quantity <= 0 || item.inventory === 0) return
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === item.productId)
      const qty = Math.min((existing?.qty ?? 0) + quantity, item.inventory ?? 999, 999)
      return existing
        ? prev.map((i) => (i.productId === item.productId ? { ...i, ...item, qty } : i))
        : [...prev, { ...item, qty }]
    })
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const removeItems = useCallback((productIds: string[]) => {
    setItems((prev) => prev.filter((i) => !productIds.includes(i.productId)))
  }, [])

  const updateQty = useCallback((productId: string, qty: number) => {
    if (!Number.isSafeInteger(qty)) return
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId))
    } else {
      setItems((prev) =>
        prev.map((i) =>
          i.productId === productId ? { ...i, qty: Math.min(qty, i.inventory || 999, 999) } : i
        )
      )
    }
  }, [])

  const clearCart = useCallback(() => setItems([]), [])
  const dismissRecoveryNotice = useCallback(() => setRecoveryNotice(""), [])

  const applyProductSnapshot = useCallback(
    (productId: string, snapshot: { price: number; inventory: number }) => {
      if (snapshot.inventory < 1) return
      setItems((previous) =>
        previous.map((item) =>
          item.productId === productId
            ? { ...item, ...snapshot, qty: Math.min(item.qty, snapshot.inventory) }
            : item
        )
      )
    },
    []
  )

  const totalQty = items.reduce((s, i) => s + i.qty, 0)
  const totalCents = items.reduce((s, i) => s + i.price * i.qty, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        totalQty,
        totalCents,
        hydrated,
        recoveryNotice,
        dismissRecoveryNotice,
        addItem,
        removeItem,
        removeItems,
        updateQty,
        applyProductSnapshot,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}
