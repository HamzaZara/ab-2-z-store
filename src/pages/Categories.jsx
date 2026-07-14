import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SEO from '../components/ui/SEO'
import { categories } from '../data/categories'

export default function Categories() {
  return (
    <div className="container-store py-10">
      <SEO
        title="Categories"
        description="Browse all AB-2-Z Store categories for commercial kitchens and homes."
        path="/categories"
      />
      <h1 className="section-title">Categories</h1>
      <p className="section-sub">
        Explore every aisle — from commercial equipment to home décor.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(i * 0.04, 0.4) }}
          >
            <Link
              to={`/category/${c.slug}`}
              className="group block overflow-hidden rounded-xl border border-ink/8 bg-white/80 dark:border-sand/10 dark:bg-ink-soft/80"
            >
              <div className="overflow-hidden">
                <img
                  src={c.image}
                  alt={c.name}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h2 className="text-lg font-semibold group-hover:text-copper">{c.name}</h2>
                <p className="mt-2 line-clamp-3 text-sm text-steel">{c.description}</p>
                {c.subcategories?.length > 0 && (
                  <p className="mt-3 text-xs uppercase tracking-wide text-copper">
                    {c.subcategories.length} subcategor{c.subcategories.length === 1 ? 'y' : 'ies'}
                  </p>
                )}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
