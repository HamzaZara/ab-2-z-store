import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const links = [
  ['', 'Dashboard'],
  ['orders', 'Orders'],
  ['addresses', 'Addresses'],
  ['wishlist', 'Wishlist'],
  ['notifications', 'Notifications'],
  ['recent', 'Recently viewed'],
  ['downloads', 'Downloads'],
  ['security', 'Security'],
  ['newsletter', 'Newsletter'],
  ['settings', 'Settings'],
  ['support', 'Support'],
  ['profile', 'Profile'],
]

export default function AccountLayout() {
  const user = useSelector((s) => s.auth.user)
  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="container-store grid gap-8 py-10 lg:grid-cols-[240px_1fr]">
      <aside className="h-fit rounded-xl border border-ink/10 bg-white/70 p-4 dark:border-sand/10 dark:bg-ink-soft/70">
        <p className="font-semibold">{user.name}</p>
        <p className="text-xs text-steel">{user.email}</p>
        <nav className="mt-4 flex flex-col gap-1 text-sm" aria-label="Account">
          {links.map(([path, label]) => (
            <NavLink
              key={path}
              to={`/account${path ? `/${path}` : ''}`}
              end={!path}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 ${isActive ? 'bg-copper text-white' : 'hover:bg-mist dark:hover:bg-ink'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div>
        <Outlet />
      </div>
    </div>
  )
}
