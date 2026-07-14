import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube, FaEnvelope, FaPhone } from 'react-icons/fa'
import { useState } from 'react'
import { toast } from 'react-toastify'
import { SITE } from '../constants'
import { categories } from '../data/categories'
import { marketingService } from '../services/marketing/marketingService'

export default function Footer() {
  const [email, setEmail] = useState('')

  const subscribe = async (e) => {
    e.preventDefault()
    if (!email.includes('@')) return toast.error('Enter a valid email')
    try {
      await marketingService.subscribe(email, 'footer')
      toast.success('Subscribed to AB-2-Z newsletter')
      setEmail('')
    } catch (err) {
      toast.error(err.message || 'Subscribe failed')
    }
  }

  return (
    <footer className="mt-20 border-t border-ink/10 bg-ink text-sand" role="contentinfo">
      <div className="container-store grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl font-semibold">
            AB-2-Z <span className="text-copper">Store</span>
          </p>
          <p className="mt-3 max-w-sm text-sm text-sand/70">{SITE.tagline}</p>
          <div className="mt-4 space-y-2 text-sm">
            <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:text-copper">
              <FaEnvelope aria-hidden /> {SITE.email}
            </a>
            <a href={`tel:${SITE.phone}`} className="flex items-center gap-2 hover:text-copper">
              <FaPhone aria-hidden /> {SITE.phoneDisplay}
            </a>
            <p className="text-sand/70">{SITE.address}</p>
            <p className="text-sand/60">{SITE.timezone}</p>
          </div>
          <div className="mt-5 flex gap-3" aria-label="Social links">
            {[
              [SITE.social.facebook, FaFacebookF, 'Facebook'],
              [SITE.social.instagram, FaInstagram, 'Instagram'],
              [SITE.social.twitter, FaTwitter, 'Twitter'],
              [SITE.social.youtube, FaYoutube, 'YouTube'],
            ].map(([href, Icon, label]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="rounded-full bg-sand/10 p-2 hover:bg-copper"
              >
                <Icon aria-hidden />
              </a>
            ))}
          </div>
          <div className="mt-6 text-xs text-sand/60">
            <p className="font-semibold text-sand/80">Business hours</p>
            <p>{SITE.businessHours.weekdays}</p>
            <p>{SITE.businessHours.saturday}</p>
            <p>{SITE.businessHours.sunday}</p>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">Company</h3>
          <ul className="mt-4 space-y-2 text-sm text-sand/75">
            {[
              ['/about', 'About'],
              ['/contact', 'Contact'],
              ['/faq', 'FAQ'],
              ['/blog', 'Blog'],
              ['/shop', 'Shop'],
              ['/deals', 'Deals'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="hover:text-copper">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold">Categories</h3>
          <ul className="mt-4 space-y-2 text-sm text-sand/75">
            {categories.slice(0, 8).map((c) => (
              <li key={c.id}>
                <Link to={`/category/${c.slug}`} className="hover:text-copper">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold">Support & legal</h3>
          <ul className="mt-4 space-y-2 text-sm text-sand/75">
            {[
              ['/shipping-policy', 'Shipping'],
              ['/refund-policy', 'Refunds & returns'],
              ['/privacy', 'Privacy'],
              ['/terms', 'Terms'],
              ['/account/support', 'Support tickets'],
              ['/account', 'My account'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="hover:text-copper">
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <h3 className="mt-6 font-semibold">Newsletter</h3>
          <form onSubmit={subscribe} className="mt-3 flex flex-col gap-2">
            <label htmlFor="footer-email" className="sr-only">
              Email
            </label>
            <input
              id="footer-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="input-field !bg-sand/10 !text-sand placeholder:text-sand/40"
            />
            <button type="submit" className="btn-primary">
              Subscribe
            </button>
          </form>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-sand/60">We accept</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {['pay-visa', 'pay-mastercard', 'pay-paypal', 'pay-cod'].map((icon) => (
                <img
                  key={icon}
                  src={`/images/icons/${icon}.svg`}
                  alt={icon.replace('pay-', '').toUpperCase()}
                  className="h-8 w-12 rounded bg-sand/10 object-contain p-1"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-sand/10 py-4 text-center text-xs text-sand/55">
        © {new Date().getFullYear()} {SITE.name}. All rights reserved. · {SITE.domain.replace('https://', '')} ·{' '}
        {SITE.currency} · {SITE.timezone}
      </div>
    </footer>
  )
}
