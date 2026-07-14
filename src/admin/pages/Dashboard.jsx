import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import CountUp from '../../components/ui/CountUp'
import SEO from '../../components/ui/SEO'
import Spinner from '../../components/ui/Spinner'
import { formatPrice } from '../../utils/format'
import { analyticsDb } from '../../services/supabase'

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => analyticsDb.dashboard(),
  })

  if (isLoading || !data) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    )
  }

  const weekRevenue = [12, 18, 15, 22, 19, 28, 24]
  const maxBar = Math.max(...weekRevenue)

  return (
    <>
      <SEO title="Admin Dashboard" path="/admin" />
      <h2 className="font-display text-3xl font-semibold">Dashboard analytics</h2>
      <p className="mt-1 text-steel">
        Live metrics {data.source === 'supabase' ? 'from Supabase' : 'from local seed (configure Supabase for production data)'}.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Revenue', Math.round(data.revenue), '€', ''],
          ['Orders', data.orders, '', ''],
          ['Products', data.products, '', ''],
          ['Customers', data.customers, '', ''],
          ['Low stock', data.lowStock, '', ''],
          ['Out of stock', data.outOfStock, '', ''],
        ].map(([label, value, prefix, suffix]) => (
          <div key={label} className="rounded-xl border border-ink/10 bg-white p-5 dark:border-sand/10 dark:bg-ink-soft">
            <p className="text-sm text-steel">{label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-copper">
              <CountUp end={Number(value) || 0} prefix={prefix} suffix={suffix} />
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-ink/10 bg-white p-5 dark:border-sand/10 dark:bg-ink-soft">
          <h3 className="font-semibold">Order volume (sample week)</h3>
          <div className="mt-6 flex h-40 items-end gap-2" role="img" aria-label="Weekly orders">
            {weekRevenue.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t bg-copper/80" style={{ height: `${(v / maxBar) * 100}%` }} />
                <span className="text-[10px] text-steel">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-5 dark:border-sand/10 dark:bg-ink-soft">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Low stock alerts</h3>
            <Link to="/admin/inventory" className="text-xs text-copper">
              Inventory →
            </Link>
          </div>
          <ul className="mt-4 max-h-40 space-y-2 overflow-auto text-sm">
            {(data.lowStockItems || data.topProducts || []).slice(0, 8).map((p) => (
              <li key={p.id} className="flex justify-between gap-2">
                <span className="truncate">{p.name}</span>
                <span className="font-semibold text-danger">{p.stock ?? '—'}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-5 dark:border-sand/10 dark:bg-ink-soft">
          <h3 className="font-semibold">Top products</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {(data.topProducts || []).slice(0, 6).map((p) => (
              <li key={p.id} className="flex justify-between gap-3">
                <span className="truncate">{p.name}</span>
                <span className="text-copper">{p.price != null ? formatPrice(p.price) : `${p.views || 0} views`}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-5 dark:border-sand/10 dark:bg-ink-soft">
          <h3 className="font-semibold">Recent orders</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {(data.recentOrders || []).length === 0 && <li className="text-steel">No orders yet</li>}
            {(data.recentOrders || []).map((o) => (
              <li key={o.order_number || o.id} className="flex justify-between">
                <span>{o.order_number}</span>
                <span className="text-steel capitalize">{o.status}</span>
              </li>
            ))}
          </ul>
          <Link to="/admin/orders" className="mt-3 inline-block text-xs text-copper">
            View all orders →
          </Link>
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-5 dark:border-sand/10 dark:bg-ink-soft lg:col-span-2">
          <h3 className="font-semibold">Recent activity</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {(data.recentActivity || []).length === 0 && (
              <li className="text-steel">Activity logs appear after admin actions in Supabase.</li>
            )}
            {(data.recentActivity || []).map((a) => (
              <li key={a.id} className="flex justify-between gap-3">
                <span>
                  {a.action} {a.entity}
                </span>
                <span className="text-xs text-steel">{new Date(a.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
