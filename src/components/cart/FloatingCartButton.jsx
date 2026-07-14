import { Link, useLocation } from 'react-router-dom'
import { FaShoppingBag } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import { selectCartCount } from '../../redux/slices/cartSlice'
import { formatPrice } from '../../utils/format'
import { selectCartSubtotal } from '../../redux/slices/cartSlice'

export default function FloatingCartButton() {
  const count = useSelector(selectCartCount)
  const subtotal = useSelector(selectCartSubtotal)
  const { pathname } = useLocation()
  if (!count || pathname.startsWith('/cart') || pathname.startsWith('/checkout')) return null

  return (
    <Link
      to="/cart"
      className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-semibold text-sand shadow-lg transition hover:bg-copper md:bottom-6"
      aria-label={`Cart: ${count} items, ${formatPrice(subtotal)}`}
    >
      <FaShoppingBag aria-hidden />
      <span className="hidden sm:inline">{count} · {formatPrice(subtotal)}</span>
      <span className="sm:hidden">{count}</span>
    </Link>
  )
}
