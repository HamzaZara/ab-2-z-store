import { FaTruck, FaShieldAlt, FaHeadset, FaUndo, FaAward } from 'react-icons/fa'

const badges = [
  { icon: FaTruck, title: 'Fast delivery', text: 'Free over €150' },
  { icon: FaShieldAlt, title: 'Secure checkout', text: 'Protected payments' },
  { icon: FaHeadset, title: 'Expert support', text: 'Mon–Sat helpdesk' },
  { icon: FaUndo, title: 'Easy returns', text: '30-day policy' },
  { icon: FaAward, title: 'Warranty cover', text: 'On all equipment' },
]

export default function TrustBadges() {
  return (
    <section className="border-y border-ink/8 bg-white/60 py-8 dark:border-sand/10 dark:bg-ink-soft/40" aria-label="Trust badges">
      <div className="container-store grid grid-cols-2 gap-4 md:grid-cols-5">
        {badges.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3">
            <span className="rounded-lg bg-copper/10 p-2.5 text-copper">
              <Icon aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-steel">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
