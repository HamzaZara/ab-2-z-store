import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { shopByRoom } from '../../data/categories'

export default function ShopByRoom() {
  return (
    <section className="container-store py-14">
      <h2 className="section-title">Shop by room</h2>
      <p className="section-sub">Find gear suited to the space you work in.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shopByRoom.map((r, i) => (
          <motion.div
            key={r.name}
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <Link to={`/category/${r.slug}`} className="group relative block overflow-hidden rounded-xl">
              <img src={r.image} alt={r.name} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-ink/35 transition group-hover:bg-ink/45" />
              <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold text-sand">{r.name}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
