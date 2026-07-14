import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FaMinus, FaPlus, FaTrash, FaBookmark } from 'react-icons/fa'
import { toast } from 'react-toastify'
import SEO from '../components/ui/SEO'
import ProductSection from '../components/home/ProductSection'
import { formatPrice } from '../utils/format'
import { useCartTotals } from '../hooks/useCartTotals'
import { couponService } from '../services/api'
import { products } from '../data/products'
import {
  increaseQty,
  decreaseQty,
  removeFromCart,
  applyCoupon,
  removeCoupon,
  saveItemForLater,
  moveToCartFromSaved,
  clearCart,
} from '../redux/slices/cartSlice'
import { SITE } from '../constants'

export default function Cart() {
  const dispatch = useDispatch()
  const items = useSelector((s) => s.cart.items)
  const saveForLater = useSelector((s) => s.cart.saveForLater)
  const recent = useSelector((s) => s.recent.items)
  const coupon = useSelector((s) => s.cart.coupon)
  const { subtotal, discount, tax, shipping, grandTotal, freeShippingRemaining } = useCartTotals()
  const [code, setCode] = useState('')
  const [giftCode, setGiftCode] = useState('')
  const [loading, setLoading] = useState(false)

  const crossSell = products
    .filter((p) => p.popular && !items.some((i) => i.id === p.id))
    .slice(0, 4)

  const applyCode = async (raw, e) => {
    e?.preventDefault()
    if (!raw.trim()) return
    setLoading(true)
    try {
      const res = await couponService.validate(raw.trim(), subtotal)
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      dispatch(applyCoupon(res.coupon))
      toast.success(`${res.coupon.type === 'giftcard' ? 'Gift card' : 'Coupon'} ${res.coupon.code} applied`)
      setCode('')
      setGiftCode('')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0 && saveForLater.length === 0) {
    return (
      <div className="container-store py-20 text-center">
        <SEO title="Cart" path="/cart" />
        <h1 className="section-title">Your cart is empty</h1>
        <p className="section-sub mx-auto">Browse our shop and add equipment or essentials.</p>
        <Link to="/shop" className="btn-primary mt-6 inline-flex">
          Continue shopping
        </Link>
        {recent.length > 0 && (
          <div className="mt-12 text-left">
            <ProductSection
              title="Recently viewed"
              products={products.filter((p) => recent.some((r) => r.id === p.id)).slice(0, 4)}
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="container-store py-10">
      <SEO title="Cart" description="Review your cart and proceed to checkout." path="/cart" />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="section-title">Shopping cart</h1>
          <p className="section-sub">{items.length} item{items.length === 1 ? '' : 's'} · saved locally</p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            className="btn-ghost text-danger"
            onClick={() => {
              dispatch(clearCart())
              toast.info('Cart cleared')
            }}
          >
            Clear cart
          </button>
        )}
      </div>

      {freeShippingRemaining > 0 && items.length > 0 && (
        <p className="mt-4 rounded-lg bg-mist/70 px-4 py-3 text-sm dark:bg-ink-soft">
          Add {formatPrice(freeShippingRemaining)} more for free shipping.
        </p>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-4 rounded-xl border border-ink/8 bg-white/80 p-4 dark:border-sand/10 dark:bg-ink-soft/80 sm:flex-row sm:items-center"
            >
              <Link to={`/product/${item.slug}`} className="shrink-0">
                <img src={item.image} alt={item.name} className="h-24 w-24 rounded-lg object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/product/${item.slug}`} className="font-semibold hover:text-copper">
                  {item.name}
                </Link>
                <p className="text-xs text-steel">SKU: {item.sku}</p>
                <p className="mt-1 font-semibold text-copper">{formatPrice(item.price)}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-md border border-ink/15 dark:border-sand/20">
                    <button type="button" className="btn-ghost px-3" aria-label="Decrease" onClick={() => dispatch(decreaseQty(item.id))}>
                      <FaMinus />
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-semibold">{item.quantity}</span>
                    <button type="button" className="btn-ghost px-3" aria-label="Increase" onClick={() => dispatch(increaseQty(item.id))}>
                      <FaPlus />
                    </button>
                  </div>
                  <button type="button" className="btn-ghost text-sm" onClick={() => dispatch(saveItemForLater(item.id))}>
                    <FaBookmark /> Save for later
                  </button>
                  <button
                    type="button"
                    className="btn-ghost text-sm text-danger"
                    onClick={() => {
                      dispatch(removeFromCart(item.id))
                      toast.info('Removed from cart')
                    }}
                  >
                    <FaTrash /> Remove
                  </button>
                </div>
              </div>
              <p className="font-semibold sm:text-right">{formatPrice(item.price * item.quantity)}</p>
            </article>
          ))}

          {saveForLater.length > 0 && (
            <div className="pt-6">
              <h2 className="text-lg font-semibold">Saved for later</h2>
              <div className="mt-3 space-y-3">
                {saveForLater.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-lg border border-ink/8 p-3 dark:border-sand/10">
                    <img src={item.image} alt="" className="h-14 w-14 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="text-sm text-copper">{formatPrice(item.price)}</p>
                    </div>
                    <button type="button" className="btn-secondary !px-3 !py-1.5 text-xs" onClick={() => dispatch(moveToCartFromSaved(item.id))}>
                      Move to cart
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="h-fit rounded-xl border border-ink/10 bg-white/80 p-5 dark:border-sand/10 dark:bg-ink-soft/80">
          <h2 className="font-semibold">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Discount</dt>
              <dd>-{formatPrice(discount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Estimated shipping</dt>
              <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Tax ({Math.round(SITE.taxRate * 100)}%)</dt>
              <dd>{formatPrice(tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-bold dark:border-sand/10">
              <dt>Grand total</dt>
              <dd className="text-copper">{formatPrice(grandTotal)}</dd>
            </div>
          </dl>

          <form onSubmit={(e) => applyCode(code, e)} className="mt-4 space-y-2">
            <label className="text-xs font-medium">Coupon</label>
            <div className="flex gap-2">
              <input className="input-field" value={code} onChange={(e) => setCode(e.target.value)} placeholder="WELCOME10" />
              <button type="submit" className="btn-secondary" disabled={loading}>
                Apply
              </button>
            </div>
          </form>
          <form onSubmit={(e) => applyCode(giftCode, e)} className="mt-3 space-y-2">
            <label className="text-xs font-medium">Gift card</label>
            <div className="flex gap-2">
              <input className="input-field" value={giftCode} onChange={(e) => setGiftCode(e.target.value)} placeholder="GIFT50" />
              <button type="submit" className="btn-secondary" disabled={loading}>
                Apply
              </button>
            </div>
          </form>
          {coupon && (
            <button type="button" className="mt-2 text-xs text-copper" onClick={() => dispatch(removeCoupon())}>
              Remove {coupon.code}
            </button>
          )}

          <Link to="/checkout" className="btn-primary mt-5 w-full">
            Checkout
          </Link>
          <Link to="/shop" className="btn-secondary mt-2 w-full">
            Continue shopping
          </Link>
        </aside>
      </div>

      {crossSell.length > 0 && <ProductSection title="You may also like" products={crossSell} />}
      {recent.length > 0 && (
        <ProductSection
          title="Recently viewed"
          products={products.filter((p) => recent.some((r) => r.id === p.id)).slice(0, 4)}
        />
      )}
    </div>
  )
}
