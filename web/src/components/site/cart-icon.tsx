"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { ShoppingBag } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { CART_LINK } from "./nav"

const subscribe = () => () => {}

export function CartIcon({ current, onNavigate }: { current: boolean; onNavigate: () => void }) {
  const { totalQty } = useCart()
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  const count = ready ? totalQty : 0

  return (
    <Link href={CART_LINK.href} className="sota-nav-link" aria-current={current ? "page" : undefined} onClick={onNavigate}>
      <ShoppingBag size={17} aria-hidden="true" />
      <span>{CART_LINK.label}</span>
      {count > 0 && <span className="sota-cart-count" aria-label={count + " vật phẩm"}>{count > 99 ? "99+" : count}</span>}
    </Link>
  )
}
