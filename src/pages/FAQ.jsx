import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FaChevronDown } from 'react-icons/fa'
import SEO from '../components/ui/SEO'
import { faqSchema } from '../utils/seo/schema'
import { SITE } from '../constants'

const FAQS = [
  {
    category: 'Orders',
    items: [
      {
        q: 'How do I place an order?',
        a: 'Browse the shop, add items to your cart, then go to checkout. You can check out as a guest or with an account. Cash on Delivery is available today; card and PayPal are coming soon.',
      },
      {
        q: 'Can I change or cancel my order?',
        a: 'Contact us as soon as possible at ' + SITE.email + '. If your order has not been dispatched, we will do our best to update or cancel it.',
      },
      {
        q: 'Where can I track my order?',
        a: 'Signed-in customers can view order status under My Account → Orders. Guests should keep their email confirmation and contact support with the order reference.',
      },
    ],
  },
  {
    category: 'Shipping',
    items: [
      {
        q: 'Do you ship within Ireland?',
        a: 'Yes. We ship across Ireland from Dublin. Delivery times vary by product size; most in-stock items leave within a few business days.',
      },
      {
        q: 'Is shipping free?',
        a: `Orders over ${SITE.currencySymbol}${SITE.freeShippingThreshold} usually qualify for free standard shipping. Smaller orders have a flat shipping fee unless a free-shipping coupon applies.`,
      },
      {
        q: 'Do you deliver commercial equipment?',
        a: 'Yes. Larger appliances may require scheduled delivery. We will confirm any special arrangements before dispatch.',
      },
    ],
  },
  {
    category: 'Returns',
    items: [
      {
        q: 'What is your return window?',
        a: 'Most unused items in original packaging can be returned within 14 days of delivery. Please see our Refund Policy for exceptions on custom or opened hygienic goods.',
      },
      {
        q: 'How do I start a return?',
        a: 'Email us with your order number and reason for return. We will share a returns authorisation and instructions.',
      },
      {
        q: 'When will I get my refund?',
        a: 'Once we receive and inspect the return, refunds are typically processed within 5–10 business days to your original payment method or account credit for COD orders.',
      },
    ],
  },
]

function AccordionItem({ item, open, onToggle }) {
  return (
    <div className="border-b border-ink/10 dark:border-sand/10">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-4 text-left font-semibold"
        aria-expanded={open}
      >
        {item.q}
        <FaChevronDown className={`shrink-0 text-copper transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-4 text-sm leading-relaxed text-steel">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FAQ() {
  const [openKey, setOpenKey] = useState('Orders-0')
  const flatFaqs = FAQS.flatMap((g) => g.items)

  return (
    <div className="container-store py-10">
      <SEO
        title="FAQ"
        description="Frequently asked questions about shipping, returns, and orders at AB-2-Z Store."
        path="/faq"
        jsonLd={faqSchema(flatFaqs)}
      />
      <h1 className="section-title">Frequently asked questions</h1>
      <p className="section-sub">
        Quick answers about shipping, returns, and orders. Still stuck?{' '}
        <Link to="/contact" className="text-copper hover:underline">
          Contact us
        </Link>
        .
      </p>

      <div className="mt-10 max-w-3xl space-y-10">
        {FAQS.map((group) => (
          <section key={group.category}>
            <h2 className="mb-2 text-xl font-semibold text-copper">{group.category}</h2>
            {group.items.map((item, i) => {
              const key = `${group.category}-${i}`
              return (
                <AccordionItem
                  key={key}
                  item={item}
                  open={openKey === key}
                  onToggle={() => setOpenKey((k) => (k === key ? '' : key))}
                />
              )
            })}
          </section>
        ))}
      </div>
    </div>
  )
}
