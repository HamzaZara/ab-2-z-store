import { FaShoppingCart } from 'react-icons/fa'
import { formatPrice } from '../../utils/format'

export default function ProductStickyBar({ product, qty, onAddCart, onBuyNow }) {
  if (!product || product.stock < 1) return null

  return (
    <div className="fixed inset-x-0 bottom-14 z-40 border-t border-ink/10 bg-sand/95 px-3 py-2 backdrop-blur dark:border-sand/10 dark:bg-ink/95 md:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink dark:text-sand">{product.name}</p>
          <p className="text-copper">
            {formatPrice(product.price)}
            <span className="ml-2 text-xs text-steel">× {qty}</span>
          </p>
        </div>
        <button type="button" className="btn-secondary !px-3 !py-2" onClick={onBuyNow} aria-label="Buy now">
          Buy
        </button>
        <button type="button" className="btn-primary !px-3 !py-2" onClick={onAddCart} aria-label="Add to cart">
          <FaShoppingCart />
        </button>
      </div>
    </div>
  )
}
