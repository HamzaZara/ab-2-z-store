import { NavLink } from 'react-router-dom'
import { FaHome, FaShoppingBag, FaHeart, FaUser, FaThLarge } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import { selectCartCount } from '../../redux/slices/cartSlice'
import { selectWishlistCount } from '../../redux/slices/wishlistSlice'

const links = [
  { to: '/', label: 'Home', icon: FaHome, end: true },
  { to: '/shop', label: 'Shop', icon: FaThLarge },
  { to: '/cart', label: 'Cart', icon: FaShoppingBag, badge: 'cart' },
  { to: '/wishlist', label: 'Wishlist', icon: FaHeart, badge: 'wish' },
  { to: '/account', label: 'Account', icon: FaUser },
]

export default function MobileNav() {
  const cart = useSelector(selectCartCount)
  const wish = useSelector(selectWishlistCount)

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/10 bg-sand/95 backdrop-blur dark:border-sand/10 dark:bg-ink/95 md:hidden"
      aria-label="Mobile navigation"
    >
      <ul className="grid grid-cols-5">
        {links.map(({ to, label, icon: Icon, end, badge }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 py-2 text-[10px] ${
                  isActive ? 'text-copper' : 'text-steel'
                }`
              }
            >
              <Icon className="text-lg" aria-hidden />
              {badge === 'cart' && cart > 0 && (
                <span className="absolute right-3 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-copper px-1 text-[9px] text-white">
                  {cart}
                </span>
              )}
              {badge === 'wish' && wish > 0 && (
                <span className="absolute right-3 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9px] text-white">
                  {wish}
                </span>
              )}
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
