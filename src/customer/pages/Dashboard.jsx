import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useQuery } from '@tanstack/react-query'
import SEO from '../../components/ui/SEO'
import { selectCartCount } from '../../redux/slices/cartSlice'
import { selectWishlistCount } from '../../redux/slices/wishlistSlice'
import { selectUnreadCount } from '../../redux/slices/notificationSlice'
import { orderDb, isSupabaseConfigured } from '../../services/supabase'

export default function CustomerDashboard() {
  const user = useSelector((s) => s.auth.user)
  const cart = useSelector(selectCartCount)
  const wish = useSelector(selectWishlistCount)
  const unread = useSelector(selectUnreadCount)
  const { data: orders = [] } = useQuery({
    queryKey: ['orders-count', user?.id],
    queryFn: () => orderDb.listForUser(user.id),
    enabled: Boolean(user?.id && isSupabaseConfigured),
  })

  return (
    <>
      <SEO title="My Account" path="/account" />
      <h1 className="section-title">Welcome, {user?.name?.split(' ')[0]}</h1>
      <p className="section-sub">Manage orders, addresses, and preferences.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Cart items', cart, '/cart'],
          ['Wishlist', wish, '/wishlist'],
          ['Unread alerts', unread, '/account/notifications'],
          ['Orders', isSupabaseConfigured ? orders.length : '—', '/account/orders'],
        ].map(([label, value, to]) => (
          <Link key={label} to={to} className="card-interactive p-5">
            <p className="text-sm text-steel">{label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-copper">{value}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
