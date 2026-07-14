import { Link, useLocation } from 'react-router-dom'
import { FaCheckCircle } from 'react-icons/fa'
import SEO from '../components/ui/SEO'
import { formatPrice } from '../utils/format'
import { pdfService } from '../services/pdf/pdfService'

export default function OrderSuccess() {
  const { state } = useLocation()
  const orderId = state?.orderId || `ABZ-${Date.now().toString().slice(-6)}`
  const total = state?.total
  const order = state?.order
  const items = state?.items

  const docOrder = order || {
    order_number: orderId,
    grand_total: total,
    payment_method: state?.paymentMethod || 'cod',
    status: 'pending',
    order_items: (items || []).map((i) => ({
      product_name: i.name,
      quantity: i.quantity,
      line_total: i.price * i.quantity,
    })),
  }

  return (
    <div className="container-store py-16 text-center">
      <SEO title="Order confirmed" path="/order-success" />
      <FaCheckCircle className="mx-auto text-5xl text-success" aria-hidden />
      <h1 className="section-title mt-4">Thank you for your order</h1>
      <p className="section-sub mx-auto">
        Order <strong>{orderId}</strong> is confirmed. A receipt will be emailed shortly.
      </p>
      {total != null && (
        <p className="mt-4 text-lg font-semibold text-copper">
          Total ({state?.paymentMethod || 'COD'}): {formatPrice(total)}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn-secondary" onClick={() => pdfService.receipt(docOrder)}>
          Download receipt PDF
        </button>
        <button type="button" className="btn-secondary" onClick={() => pdfService.invoice(docOrder)}>
          Download invoice PDF
        </button>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/account/orders" className="btn-primary">
          View orders
        </Link>
        <Link to="/shop" className="btn-secondary">
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
