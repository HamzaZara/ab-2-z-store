import { NavLink, Outlet, Navigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  FaTachometerAlt,
  FaBox,
  FaTags,
  FaShoppingCart,
  FaUsers,
  FaStar,
  FaTicketAlt,
  FaBell,
  FaWarehouse,
  FaImage,
  FaCog,
  FaSearch,
  FaChartBar,
  FaEnvelope,
  FaComments,
  FaShieldAlt,
  FaFileInvoiceDollar,
} from 'react-icons/fa'

const nav = [
  ['', 'Dashboard', FaTachometerAlt],
  ['analytics', 'Analytics', FaChartBar],
  ['invoices', 'Invoice Generator', FaFileInvoiceDollar],
  ['invoices/history', 'Invoice History', FaFileInvoiceDollar],
  ['products', 'Products', FaBox],
  ['categories', 'Categories', FaTags],
  ['orders', 'Orders', FaShoppingCart],
  ['payments', 'Payments', FaShoppingCart],
  ['shipping', 'Shipping', FaWarehouse],
  ['tax', 'Tax', FaCog],
  ['blog', 'Blog CMS', FaEnvelope],
  ['marketing', 'Marketing', FaBell],
  ['emails', 'Email logs', FaEnvelope],
  ['customers', 'Customers', FaUsers],
  ['reviews', 'Reviews', FaStar],
  ['coupons', 'Coupons', FaTicketAlt],
  ['inventory', 'Inventory', FaWarehouse],
  ['media', 'Media Library', FaImage],
  ['banners', 'Banners', FaImage],
  ['notifications', 'Notifications', FaBell],
  ['newsletter', 'Newsletter', FaEnvelope],
  ['chat', 'Chat', FaComments],
  ['seo', 'SEO', FaSearch],
  ['footer', 'Footer editor', FaCog],
  ['homepage', 'Homepage editor', FaImage],
  ['tickets', 'Support tickets', FaTicketAlt],
  ['settings', 'Site Settings', FaCog],
  ['users', 'Users', FaUsers],
  ['system', 'System health', FaShieldAlt],
  ['roles', 'Roles & Permissions', FaShieldAlt],
]

export default function AdminLayout() {
  const user = useSelector((s) => s.auth.user)
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/account" replace />

  return (
    <div className="min-h-screen bg-mist/40 dark:bg-ink">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-ink/10 bg-ink text-sand md:block">
          <div className="p-5">
            <Link to="/admin" className="font-display text-xl font-semibold">
              AB-2-Z <span className="text-copper">Admin</span>
            </Link>
            <p className="mt-1 text-xs text-sand/60">{user.name}</p>
          </div>
          <nav className="space-y-0.5 px-3 pb-8 text-sm">
            {nav.map(([path, label, Icon]) => (
              <NavLink
                key={path}
                to={`/admin${path ? `/${path}` : ''}`}
                end={!path}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-md px-3 py-2 transition ${
                    isActive ? 'bg-copper text-white' : 'hover:bg-sand/10'
                  }`
                }
              >
                <Icon className="opacity-80" /> {label}
              </NavLink>
            ))}
            <Link to="/" className="mt-4 flex items-center gap-2 rounded-md px-3 py-2 text-sand/70 hover:bg-sand/10">
              ← View storefront
            </Link>
          </nav>
        </aside>
        <main className="flex-1 overflow-auto">
          <header className="sticky top-0 z-10 border-b border-ink/10 bg-white/90 px-4 py-3 backdrop-blur dark:border-sand/10 dark:bg-ink-soft/90 md:px-8">
            <div className="flex items-center justify-between">
              <h1 className="font-semibold">Admin Panel</h1>
              <Link to="/shop" className="text-sm text-copper md:hidden">
                Store
              </Link>
            </div>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 text-xs md:hidden">
              {nav.slice(0, 8).map(([path, label]) => (
                <NavLink
                  key={path}
                  to={`/admin${path ? `/${path}` : ''}`}
                  className="whitespace-nowrap rounded-full bg-mist px-3 py-1 dark:bg-ink"
                >
                  {label}
                </NavLink>
              ))}
            </div>
          </header>
          <div className="p-4 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
