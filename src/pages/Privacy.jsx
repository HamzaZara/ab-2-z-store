import SEO from '../components/ui/SEO'
import { SITE } from '../constants'

export default function Privacy() {
  return (
    <div className="container-store prose-store max-w-3xl py-10">
      <SEO
        title="Privacy Policy"
        description="How AB-2-Z Store collects, uses, and protects your personal information."
        path="/privacy"
      />
      <h1 className="section-title">Privacy Policy</h1>
      <p className="section-sub">Last updated: July 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-steel dark:text-mist/80">
        <p>
          {SITE.name} (“we”, “us”) respects your privacy. This policy explains what information we collect when
          you use {SITE.domain}, how we use it, and the choices you have. We operate from {SITE.address}.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Information we collect</h2>
        <p>
          We may collect account details (name, email, phone), shipping and billing addresses, order history,
          support messages, and technical data such as browser type and pages visited. Payment card details for
          future Stripe/PayPal options will be processed by those providers — we do not store full card numbers
          on our servers.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">How we use information</h2>
        <p>
          We use your data to fulfil orders, provide customer support, improve the store experience, send
          transactional emails, and — only with consent where required — marketing updates. We do not sell your
          personal information.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Cookies & storage</h2>
        <p>
          The site may use local storage for cart, wishlist, compare lists, theme preference, and login session
          to keep your experience consistent across visits. You can clear browser storage at any time.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Sharing</h2>
        <p>
          We share data with service providers only as needed to operate the store (hosting, delivery partners,
          email). We may disclose information if required by law or to protect our rights and customers.
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Your rights</h2>
        <p>
          Under applicable Irish and EU (GDPR) rules, you may request access, correction, or deletion of your
          personal data. Contact us at{' '}
          <a href={`mailto:${SITE.email}`} className="text-copper hover:underline">
            {SITE.email}
          </a>
          .
        </p>
        <h2 className="text-lg font-semibold text-ink dark:text-sand">Contact</h2>
        <p>
          Questions about this policy? Email {SITE.email} or call {SITE.phoneDisplay}.
        </p>
      </div>
    </div>
  )
}
