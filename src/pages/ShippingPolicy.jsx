import SEO from '../components/ui/SEO'
import { SITE } from '../constants'
import { formatPrice } from '../utils/format'

export default function ShippingPolicy() {
  return (
    <div className="container-store max-w-3xl py-10">
      <SEO
        title="Shipping Policy"
        description="Delivery times, shipping rates, and coverage for AB-2-Z Store orders."
        path="/shipping-policy"
      />
      <h1 className="section-title">Shipping Policy</h1>
      <p className="section-sub">Last updated: July 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-steel dark:text-mist/80">
        <p>
          {SITE.name} ships kitchen and home products primarily within Ireland from our Dublin base. Delivery
          times depend on stock levels, product size, and destination.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Rates</h2>
        <p>
          Standard shipping is a flat rate of {formatPrice(SITE.flatShipping)} on orders below{' '}
          {formatPrice(SITE.freeShippingThreshold)}. Orders at or above that threshold receive free standard
          shipping unless noted otherwise on the product page. Coupons such as FREESHIP may also waive shipping.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Processing & delivery</h2>
        <p>
          In-stock items are typically prepared within 1–3 business days. Transit usually takes a further 2–7
          business days within Ireland. Large commercial equipment (ovens, freezers, etc.) may need scheduled or
          white-glove delivery — we will contact you to arrange a suitable window.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Addresses & failed delivery</h2>
        <p>
          Please ensure your shipping address and phone number are correct. If a courier cannot complete delivery
          due to incomplete information or repeated missed appointments, additional fees may apply for redelivery.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">International orders</h2>
        <p>
          International shipping may be available on request. Duties, taxes, and extended lead times can apply.
          Contact {SITE.email} before ordering bulky equipment for delivery outside Ireland.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Questions</h2>
        <p>
          For shipping updates, email{' '}
          <a href={`mailto:${SITE.email}`} className="text-copper hover:underline">
            {SITE.email}
          </a>{' '}
          or call {SITE.phoneDisplay} during business hours ({SITE.businessHours.weekdays}).
        </p>
      </div>
    </div>
  )
}
