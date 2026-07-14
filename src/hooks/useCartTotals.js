import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import { SITE } from '../constants'
import { selectCartSubtotal } from '../redux/slices/cartSlice'

export function useCartTotals(deliveryMethod = 'standard') {
  const subtotal = useSelector(selectCartSubtotal)
  const coupon = useSelector((s) => s.cart.coupon)

  return useMemo(() => {
    let discount = 0
    let shipping =
      deliveryMethod === 'express'
        ? SITE.expressShipping
        : subtotal >= SITE.freeShippingThreshold
          ? 0
          : SITE.flatShipping

    if (coupon) {
      if (coupon.type === 'percent') discount = (subtotal * coupon.value) / 100
      else if (coupon.type === 'fixed' || coupon.type === 'giftcard') discount = coupon.value
      else if (coupon.type === 'shipping') shipping = 0
    }

    discount = Math.min(discount, subtotal)
    const taxable = Math.max(0, subtotal - discount)
    const tax = taxable * SITE.taxRate
    const grandTotal = Math.max(0, taxable + tax + shipping)

    return {
      subtotal,
      discount,
      tax,
      shipping,
      grandTotal,
      freeShippingRemaining: Math.max(0, SITE.freeShippingThreshold - subtotal),
    }
  }, [subtotal, coupon, deliveryMethod])
}
