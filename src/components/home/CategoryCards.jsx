import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { categories } from '../../data/categories'

export default function CategoryCards({ limit = 8, title = 'Shop by Category' }) {
  const list = categories.slice(0, limit)

  return (
    <section className="container-store py-16">
      <h2 className="section-title">{title}</h2>
      <p className="section-sub">From commercial equipment to home décor — find the right aisle.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <Link to={`/category/${c.slug}`} className="group relative block overflow-hidden rounded-xl">
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-sand">
                <h3 className="text-lg font-semibold">{c.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-sand/75">{c.description}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
