import SEO from '../components/ui/SEO'
import { SITE } from '../constants'

export default function Terms() {
  return (
    <div className="container-store max-w-3xl py-10">
      <SEO
        title="Terms of Service"
        description="Terms and conditions for using AB-2-Z Store."
        path="/terms"
      />
      <h1 className="section-title">Terms of Service</h1>
      <p className="section-sub">Last updated: July 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-steel dark:text-mist/80">
        <p>
          Welcome to {SITE.name}. By accessing {SITE.domain} or placing an order, you agree to these Terms of
          Service. If you do not agree, please do not use the store.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Orders & pricing</h2>
        <p>
          Product availability and prices are shown in {SITE.currency} and may change without notice. We reserve
          the right to refuse or cancel orders (for example in cases of pricing errors, stock issues, or suspected
          fraud). An order confirmation email or status update does not guarantee acceptance until we confirm
          dispatch.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Accounts</h2>
        <p>
          You are responsible for keeping login credentials secure and for activity under your account. Provide
          accurate contact and delivery information so we can complete your orders.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Use of the website</h2>
        <p>
          You may not misuse the site, attempt unauthorised access, scrape content for commercial reuse without
          permission, or upload harmful material. Product images and descriptions are for guidance; minor
          variations in finish or packaging may occur.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Liability</h2>
        <p>
          To the fullest extent permitted by Irish law, {SITE.name} is not liable for indirect or consequential
          losses arising from use of the site or products, except where liability cannot be limited by law
          (including for death or personal injury caused by negligence, or for defective products under applicable
          consumer protection rules).
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Governing law</h2>
        <p>
          These terms are governed by the laws of Ireland. Disputes will be subject to the courts of Ireland,
          without prejudice to mandatory consumer protections in your place of residence where applicable.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Contact</h2>
        <p>
          For terms questions, email{' '}
          <a href={`mailto:${SITE.email}`} className="text-copper hover:underline">
            {SITE.email}
          </a>{' '}
          or call {SITE.phoneDisplay}.
        </p>
      </div>
    </div>
  )
}
