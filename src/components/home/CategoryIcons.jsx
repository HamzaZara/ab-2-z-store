import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { categories } from '../../data/categories'

export default function CategoryIcons() {
  return (
    <section className="container-store py-12">
      <h2 className="section-title">Shop by appliance</h2>
      <p className="section-sub">Browse every department at a glance.</p>
      <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {categories.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.03 }}
          >
            <Link
              to={`/category/${c.slug}`}
              className="flex h-full flex-col items-center rounded-xl border border-ink/8 bg-white/80 p-3 text-center transition hover:border-copper hover:shadow-sm dark:border-sand/10 dark:bg-ink-soft/80"
            >
              <span className="text-2xl" aria-hidden>
                {c.icon}
              </span>
              <span className="mt-2 text-xs font-medium leading-tight">{c.name}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
