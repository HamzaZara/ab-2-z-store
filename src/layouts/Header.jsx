import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FaBars,
  FaTimes,
  FaHeart,
  FaShoppingBag,
  FaUser,
  FaMoon,
  FaSun,
  FaBell,
  FaExchangeAlt,
  FaChevronDown,
} from 'react-icons/fa'
import { SITE } from '../constants'
import { categories } from '../data/categories'
import { selectCartCount } from '../redux/slices/cartSlice'
import { selectWishlistCount } from '../redux/slices/wishlistSlice'
import { selectUnreadCount, markAllRead } from '../redux/slices/notificationSlice'
import { setMobileMenu, toggleTheme, setCurrency, setLanguage } from '../redux/slices/uiSlice'
import LiveSearch from '../components/search/LiveSearch'
import { formatDate } from '../utils/format'

export default function Header() {
  const dispatch = useDispatch()
  const cartCount = useSelector(selectCartCount)
  const wishCount = useSelector(selectWishlistCount)
  const unread = useSelector(selectUnreadCount)
  const notifications = useSelector((s) => s.notifications.items)
  const compareCount = useSelector((s) => s.compare.items.length)
  const theme = useSelector((s) => s.ui.theme)
  const mobileOpen = useSelector((s) => s.ui.mobileMenuOpen)
  const user = useSelector((s) => s.auth.user)
  const currency = useSelector((s) => s.ui.currency)
  const language = useSelector((s) => s.ui.language)
  const [scrolled, setScrolled] = useState(false)
  const [mega, setMega] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 transition ${
        scrolled
          ? 'border-b border-ink/10 bg-sand/95 shadow-sm backdrop-blur dark:border-sand/10 dark:bg-ink/95'
          : 'bg-sand/80 backdrop-blur dark:bg-ink/80'
      }`}
    >
      <div className="border-b border-ink/8 bg-ink text-sand dark:border-sand/10">
        <div className="container-store flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs">
          <p className="opacity-90">
            Free shipping over €{SITE.freeShippingThreshold} · {SITE.phoneDisplay}
          </p>
          <div className="flex items-center gap-3">
            <select
              value={language}
              onChange={(e) => dispatch(setLanguage(e.target.value))}
              className="bg-transparent outline-none"
              aria-label="Language"
            >
              <option value="en">EN</option>
              <option value="ga">GA</option>
            </select>
            <select
              value={currency}
              onChange={(e) => dispatch(setCurrency(e.target.value))}
              className="bg-transparent outline-none"
              aria-label="Currency"
            >
              <option value="EUR">EUR €</option>
              <option value="USD">USD $</option>
              <option value="GBP">GBP £</option>
            </select>
          </div>
        </div>
      </div>

      <div className="container-store flex items-center gap-4 py-3 lg:gap-6">
        <button
          type="button"
          className="btn-ghost lg:hidden"
          onClick={() => dispatch(setMobileMenu(!mobileOpen))}
          aria-label="Menu"
        >
          {mobileOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>

        <Link to="/" className="shrink-0">
          <span className="font-display text-2xl font-semibold tracking-tight text-ink dark:text-sand sm:text-3xl">
            AB-2-Z
          </span>
          <span className="ml-1 text-sm font-medium text-copper">Store</span>
        </Link>

        <div className="hidden flex-1 lg:block">
          <LiveSearch />
        </div>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            className="btn-ghost"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <FaSun /> : <FaMoon />}
          </button>

          <div className="relative">
            <button
              type="button"
              className="btn-ghost relative"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
            >
              <FaBell />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-copper px-1 text-[10px] text-white">
                  {unread}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-ink/10 bg-white p-3 shadow-xl dark:border-sand/15 dark:bg-ink-soft">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-semibold">Notifications</p>
                  <button type="button" className="text-xs text-copper" onClick={() => dispatch(markAllRead())}>
                    Mark all read
                  </button>
                </div>
                <ul className="max-h-72 space-y-2 overflow-auto">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className={`rounded-lg px-3 py-2 text-sm ${n.read ? 'opacity-70' : 'bg-mist/60 dark:bg-ink'}`}
                    >
                      <p className="font-medium">{n.title}</p>
                      <p className="text-xs text-steel">{n.message}</p>
                      <p className="mt-1 text-[10px] text-steel">{formatDate(n.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Link to="/compare" className="btn-ghost relative" aria-label="Compare">
            <FaExchangeAlt />
            {compareCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-sand dark:bg-copper">
                {compareCount}
              </span>
            )}
          </Link>
          <Link to="/wishlist" className="btn-ghost relative" aria-label="Wishlist">
            <FaHeart />
            {wishCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] text-white">
                {wishCount}
              </span>
            )}
          </Link>
          <Link to="/cart" className="btn-ghost relative" aria-label="Cart">
            <FaShoppingBag />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-copper px-1 text-[10px] text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <Link to={user ? '/account' : '/login'} className="btn-ghost" aria-label="Account">
            <FaUser />
            <span className="hidden text-sm md:inline">{user ? user.name.split(' ')[0] : 'Account'}</span>
          </Link>
        </div>
      </div>

      <nav className="hidden border-t border-ink/8 dark:border-sand/10 lg:block">
        <div className="container-store flex items-center gap-6 py-2 text-sm font-medium">
          <div
            className="relative"
            onMouseEnter={() => setMega(true)}
            onMouseLeave={() => setMega(false)}
          >
            <button type="button" className="inline-flex items-center gap-1 py-2 hover:text-copper">
              Categories <FaChevronDown className="text-xs" />
            </button>
            {mega && (
              <div className="absolute left-0 top-full z-50 w-[720px] rounded-b-xl border border-ink/10 bg-white p-6 shadow-xl dark:border-sand/15 dark:bg-ink-soft">
                <div className="grid grid-cols-3 gap-4">
                  {categories.slice(0, 9).map((c) => (
                    <Link
                      key={c.id}
                      to={`/category/${c.slug}`}
                      className="rounded-lg p-2 hover:bg-sand dark:hover:bg-ink"
                      onClick={() => setMega(false)}
                    >
                      <p className="font-semibold">{c.name}</p>
                      <p className="line-clamp-2 text-xs text-steel">{c.description}</p>
                    </Link>
                  ))}
                </div>
                <Link to="/categories" className="mt-4 inline-block text-sm font-semibold text-copper">
                  View all categories →
                </Link>
              </div>
            )}
          </div>
          {[
            ['/', 'Home'],
            ['/shop', 'Shop'],
            ['/deals', 'Deals'],
            ['/about', 'About'],
            ['/contact', 'Contact'],
            ['/faq', 'FAQ'],
          ].map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `py-2 transition hover:text-copper ${isActive ? 'text-copper' : ''}`
              }
            >
              {label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <Link to="/admin" className="ml-auto text-copper">
              Admin
            </Link>
          )}
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft lg:hidden">
          <LiveSearch onClose={() => dispatch(setMobileMenu(false))} />
          <div className="mt-4 flex flex-col gap-2 text-sm font-medium">
            {['/', '/shop', '/categories', '/deals', '/wishlist', '/cart', '/about', '/contact', '/faq'].map(
              (to) => (
                <Link key={to} to={to} onClick={() => dispatch(setMobileMenu(false))} className="py-2 capitalize">
                  {to === '/' ? 'Home' : to.replace('/', '')}
                </Link>
              ),
            )}
          </div>
        </div>
      )}
    </header>
  )
}
