"use client"

import { useCart } from "@/lib/cart-context"
import { formatShopPrice } from "@/lib/shop-price"
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRef, useSyncExternalStore } from "react"

const subscribe = () => () => {}

export function CartIcon() {
  const cart = useCart()
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const items = ready ? cart.items : []
  const totalQty = ready ? cart.totalQty : 0
  const drawer = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        type="button"
        className="group relative inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-[#2b2b2b] hover:text-white cursor-pointer"
        aria-label={totalQty ? `Giỏ hàng, ${totalQty} vật phẩm` : "Giỏ hàng"}
        aria-haspopup="dialog"
        onClick={() => drawer.current?.showModal()}
      >
        <ShoppingBag className="size-[17px]" />
        {totalQty > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 flex min-w-4 h-4 items-center justify-center rounded-full bg-[#eb0400] px-1 text-[10px] font-bold text-white"
          >
            {totalQty > 99 ? "99+" : totalQty}
          </span>
        )}
      </button>
      <dialog
        ref={drawer}
        aria-label="Xem nhanh giỏ hàng"
        className="gallery-page gallery-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md border-l border-[#d7d7d7] p-0 shadow-2xl backdrop:bg-black/60"
        onClick={(event) => {
          if (event.target === event.currentTarget) drawer.current?.close()
        }}
      >
        <div className="flex h-full flex-col p-5 sm:p-7">
          <header className="flex items-start justify-between gap-3 border-b border-[#e5e5e5] pb-4">
            <div>
              <h2 className="font-heading text-3xl font-semibold text-black">Giỏ hàng</h2>
              <p className="mt-1 font-mono text-xs uppercase tracking-wider text-stone-600">
                {totalQty} vật phẩm
              </p>
            </div>
            <button
              type="button"
              className="gallery-icon-button"
              aria-label="Đóng giỏ hàng"
              onClick={() => drawer.current?.close()}
            >
              <X className="size-4" />
            </button>
          </header>
          {items.length > 0 ? (
            <ul className="flex-1 divide-y divide-[#e5e5e5] overflow-y-auto">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-4 py-4">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-[2px] border border-[#e5e5e5] bg-stone-100">
                    <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-heading text-xl leading-tight">{item.name}</p>
                    <p className="mt-1 text-sm text-stone-700">
                      {item.qty} × {formatShopPrice(item.price, item.productId)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => cart.updateQty(item.productId, item.qty - 1)}
                        disabled={item.qty <= 1}
                        className="gallery-icon-button"
                        aria-label={`Giảm số lượng ${item.name}`}
                      >
                        <Minus className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => cart.updateQty(item.productId, item.qty + 1)}
                        disabled={item.qty >= (item.inventory ?? Number.POSITIVE_INFINITY)}
                        className="gallery-icon-button"
                        aria-label={`Tăng số lượng ${item.name}`}
                      >
                        <Plus className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => cart.removeItem(item.productId)}
                        className="gallery-icon-button"
                        aria-label={`Xóa ${item.name}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex-1 pt-6 text-stone-700">
              {ready && cart.hydrated ? "Bạn chưa thêm vật phẩm nào." : "Đang tải giỏ hàng…"}
            </p>
          )}
          <Link
            href={items.length ? "/gio-hang" : "/cua-hang"}
            onClick={() => drawer.current?.close()}
            className="gallery-action mt-4 w-full"
          >
            {items.length ? "Xem giỏ hàng và đặt hàng" : "Xem quà lưu niệm"}
          </Link>
        </div>
      </dialog>
    </>
  )
}
