import SEO from '../components/ui/SEO'
import { SITE } from '../constants'

export default function RefundPolicy() {
  return (
    <div className="container-store max-w-3xl py-10">
      <SEO
        title="Refund Policy"
        description="Returns and refunds process for AB-2-Z Store purchases."
        path="/refund-policy"
      />
      <h1 className="section-title">Refund Policy</h1>
      <p className="section-sub">Last updated: July 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-steel dark:text-mist/80">
        <p>
          We want you to be satisfied with purchases from {SITE.name}. If something is not right, this policy
          explains how returns and refunds work for consumer orders in Ireland.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Return window</h2>
        <p>
          Most unused products may be returned within 14 days of delivery if they are in original packaging with
          all accessories and documentation. You must request a returns authorisation before sending goods back.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Non-returnable items</h2>
        <p>
          For hygiene and safety reasons, opened personal or sanitary items, custom-cut or made-to-order equipment,
          and clearance items marked final sale generally cannot be returned unless faulty. Used commercial
          equipment that shows installation wear may be ineligible for a full refund.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Faulty or damaged goods</h2>
        <p>
          If an item arrives damaged or is defective, contact us within 48 hours with photos and your order number.
          We will arrange a replacement, repair under warranty where applicable, or refund in line with Irish
          consumer law.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Refund process</h2>
        <p>
          Approved refunds are processed within 5–10 business days after we receive and inspect the return. Card or
          PayPal refunds (when those methods are enabled) go back to the original payment method. Cash on Delivery
          orders may be refunded by bank transfer or store credit as agreed with you.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Return shipping</h2>
        <p>
          Return shipping for change-of-mind returns is typically the customer’s responsibility unless we shipped
          the wrong item or the product is faulty. We will confirm the return address when we issue authorisation.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Contact</h2>
        <p>
          Start a return or ask about a refund at{' '}
          <a href={`mailto:${SITE.email}`} className="text-copper hover:underline">
            {SITE.email}
          </a>{' '}
          or {SITE.phoneDisplay}.
        </p>
      </div>
    </div>
  )
}
