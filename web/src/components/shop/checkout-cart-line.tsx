"use client"

import type { CartItem } from "@/lib/cart-context"
import type { CartChange } from "@/lib/cart-review"
import { formatShopPrice } from "@/lib/shop-price"
import { ImageOff, Minus, Plus, Trash2 } from "lucide-react"
import Image from "next/image"
import { CartChangeNotice } from "./cart-change-notice"

// the generic shop photo stands in for a missing product photo; never show it as if it were the item
const PLACEHOLDER_PHOTO = "/souvenirs-editorial.webp"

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
    <li className="sota-cart-line grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-3 py-5 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:gap-5">
      <div className="relative aspect-square overflow-hidden border border-[#e5e5e5] bg-stone-100">
        {item.image && item.image !== PLACEHOLDER_PHOTO ? (
          <Image src={item.image} alt="" fill sizes="120px" className="object-cover" />
        ) : (
          <ImageOff className="absolute inset-0 m-auto size-5 text-stone-400" aria-hidden="true" />
        )}
      </div>
      <div>
        <p className="break-words font-heading text-xl font-semibold leading-tight text-black sm:text-2xl">
          {item.name}
        </p>
        <p className="mt-1 text-sm text-stone-600">
          {formatShopPrice(item.price, item.productId)} / món
        </p>
        {change && (
          <CartChangeNotice item={item} change={change} disabled={busy} onApply={onApply} />
        )}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <fieldset
            aria-label={`Số lượng ${item.name}`}
            className="flex min-w-0 items-center gap-1.5"
          >
            <button
              type="button"
              disabled={busy || item.qty <= 1}
              onClick={() => onQuantity(item.qty - 1)}
              className="gallery-icon-button"
              aria-label={"Giảm số lượng " + item.name}
            >
              <Minus className="size-4" />
            </button>
            <span
              key={item.qty}
              className="sota-cart-qty w-7 text-center font-mono text-sm tabular-nums"
            >
              {item.qty}
            </span>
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
          </fieldset>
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
      <p
        key={item.qty}
        className="sota-cart-qty col-start-2 font-mono font-bold text-black sm:col-start-3 sm:text-lg"
      >
        {formatShopPrice(item.price * item.qty, item.productId)}
      </p>
    </li>
  )
}
