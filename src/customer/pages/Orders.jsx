import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import SEO from '../../components/ui/SEO'
import Spinner from '../../components/ui/Spinner'
import { formatPrice, formatDate } from '../../utils/format'
import { orderDb, isSupabaseConfigured } from '../../services/supabase'
import { pdfService } from '../../services/pdf/pdfService'

export default function Orders() {
  const user = useSelector((s) => s.auth.user)
  const { data = [], isLoading, error } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: () => orderDb.listForUser(user.id),
    enabled: Boolean(user?.id && isSupabaseConfigured),
  })

  return (
    <>
      <SEO title="Orders" path="/account/orders" />
      <h1 className="section-title">Orders</h1>
      {!isSupabaseConfigured && (
        <p className="mt-2 text-sm text-steel">Connect Supabase to load live order history.</p>
      )}
      {isLoading && (
        <div className="mt-8 flex justify-center">
          <Spinner />
        </div>
      )}
      {error && <p className="mt-4 text-danger">{error.message}</p>}
      <div className="mt-6 space-y-4">
        {(data || []).map((o) => (
          <article key={o.id} className="card-interactive p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{o.order_number}</p>
              <span className="badge bg-mist capitalize text-ink dark:bg-ink dark:text-sand">{o.status}</span>
            </div>
            <p className="mt-1 text-sm text-steel">{formatDate(o.created_at)}</p>
            <p className="mt-2 text-sm">
              {(o.order_items || []).map((i) => i.product_name).join(', ')}
            </p>
            <p className="mt-3 font-semibold text-copper">{formatPrice(o.grand_total)}</p>
            {o.tracking_number && (
              <p className="mt-1 text-sm text-steel">Tracking: {o.tracking_number}</p>
            )}
            {o.estimated_delivery && (
              <p className="mt-1 text-sm text-steel">Est. delivery: {formatDate(o.estimated_delivery)}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn-secondary !py-1.5 !text-xs" onClick={() => pdfService.invoice(o)}>
                Invoice
              </button>
              <button type="button" className="btn-secondary !py-1.5 !text-xs" onClick={() => pdfService.receipt(o)}>
                Receipt
              </button>
            </div>
          </article>
        ))}
        {isSupabaseConfigured && !isLoading && data.length === 0 && (
          <p className="text-steel">No orders yet.</p>
        )}
      </div>
    </>
  )
}
