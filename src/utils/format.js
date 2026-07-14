import { SITE } from '../constants'

export const formatPrice = (amount, currency = SITE.currency) => {
  try {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${SITE.currencySymbol}${Number(amount).toFixed(2)}`
  }
}

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

export const calcDiscountedPrice = (price, discount) =>
  price - (price * (discount || 0)) / 100

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

export const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
