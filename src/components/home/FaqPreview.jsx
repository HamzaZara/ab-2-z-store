import { Link } from 'react-router-dom'
import { useState } from 'react'

const items = [
  { q: 'Do you ship across Ireland?', a: 'Yes. Standard delivery is typically 3–7 business days; express available at checkout.' },
  { q: 'Is commercial equipment warrantied?', a: 'Most commercial items include a 2-year manufacturer warranty.' },
  { q: 'Can I return an unused item?', a: 'Unused items in original packaging can be returned within 30 days.' },
]

export default function FaqPreview() {
  const [open, setOpen] = useState(0)
  return (
    <section className="container-store py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="section-title">FAQ preview</h2>
          <p className="section-sub">Quick answers before you buy.</p>
        </div>
        <Link to="/faq" className="text-sm font-semibold text-copper">
          View all FAQs →
        </Link>
      </div>
      <div className="mt-6 space-y-2">
        {items.map((item, i) => (
          <div key={item.q} className="rounded-xl border border-ink/8 bg-white/70 dark:border-sand/10 dark:bg-ink-soft/70">
            <button
              type="button"
              className="flex w-full items-center justify-between px-4 py-3 text-left font-medium"
              onClick={() => setOpen(open === i ? -1 : i)}
              aria-expanded={open === i}
            >
              {item.q}
              <span aria-hidden>{open === i ? '−' : '+'}</span>
            </button>
            {open === i && <p className="border-t border-ink/5 px-4 py-3 text-sm text-steel dark:border-sand/10">{item.a}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
