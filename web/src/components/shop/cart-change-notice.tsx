import type { CartItem } from "@/lib/cart-context"
import type { CartChange } from "@/lib/cart-review"
import { formatShopPrice } from "@/lib/shop-price"

export function CartChangeNotice({
  item,
  change,
  disabled,
  onApply,
}: {
  item: CartItem
  change: CartChange
  disabled: boolean
  onApply: () => void
}) {
  if (change.unavailable || change.inventory === 0) {
    return (
      <p className="mt-2 text-sm font-semibold text-[#9b1c1c]">
        {change.unavailable ? "Vật phẩm không còn bán." : "Vật phẩm đã hết hàng."} Hãy bỏ khỏi giỏ
        để tiếp tục.
      </p>
    )
  }

  return (
    <div className="mt-2 space-y-1 border-l-2 border-[#c81e1e] pl-3 text-sm text-stone-800">
      {change.price !== item.price && (
        <p className="tabular-nums">
          Giá mới <strong>{formatShopPrice(change.price, item.productId)}</strong> / món
        </p>
      )}
      {change.inventory < item.qty && (
        <p>
          Chỉ còn <strong>{change.inventory}</strong> món. Số lượng sẽ giảm khi cập nhật.
        </p>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={onApply}
        className="min-h-11 text-sm font-semibold text-[#9b1c1c] underline underline-offset-4 disabled:opacity-60"
        aria-label={`Cập nhật ${item.name}`}
      >
        Áp dụng cập nhật
      </button>
    </div>
  )
}
