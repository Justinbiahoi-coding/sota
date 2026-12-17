"use client"

import type { CartItem } from "@/lib/cart-context"
import type { CartChange } from "@/lib/cart-review"
import { formatShopPrice } from "@/lib/shop-price"
import { Minus, Plus, Trash2 } from "lucide-react"
import Image from "next/image"
import { CartChangeNotice } from "./cart-change-notice"

export function CheckoutCartLine({
  item,
  change,
  busy,
  onQuantity,
  onRemove,
  onApply,
}: {
  item: CartItem
  change?: CartChange
  busy: boolean
  onQuantity: (qty: number) => void
  onRemove: () => void
  onApply: () => void
}) {
  return (
    <li className="grid grid-cols-[3.75rem_minmax(0,1fr)] items-start gap-3 py-4 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:gap-4">
      <div className="relative aspect-square overflow-hidden border border-[#e5e5e5] bg-stone-100">
        <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />
      </div>
      <div>
        <p className="break-words font-heading text-xl font-semibold leading-tight text-black">
          {item.name}
        </p>
        <p className="mt-1 text-sm text-stone-600">
          {formatShopPrice(item.price, item.productId)} / món
        </p>
        {change && (
          <CartChangeNotice item={item} change={change} disabled={busy} onApply={onApply} />
        )}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={busy || item.qty <= 1}
            onClick={() => onQuantity(item.qty - 1)}
            className="gallery-icon-button"
            aria-label={"Giảm số lượng " + item.name}
          >
            <Minus className="size-4" />
          </button>
          <span className="w-7 text-center font-mono text-sm tabular-nums">{item.qty}</span>
          <button
            type="button"
            disabled={
              busy || Boolean(change) || item.qty >= (item.inventory ?? Number.POSITIVE_INFINITY)
            }
            onClick={() => onQuantity(item.qty + 1)}
            className="gallery-icon-button"
            aria-label={"Tăng số lượng " + item.name}
          >
            <Plus className="size-4" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onRemove}
            className="gallery-icon-button ml-1"
            aria-label={"Xóa " + item.name}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
      <p className="col-start-2 font-mono font-bold text-black sm:col-start-3">
        {formatShopPrice(item.price * item.qty, item.productId)}
      </p>
    </li>
  )
}
