import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const promos = [
  {
    title: 'Commercial kitchen week',
    text: 'Up to 20% on ovens & dough machines',
    to: '/deals',
    image: '/images/banners/offer-1.jpg',
  },
  {
    title: 'Home essentials',
    text: 'Air fryers, microwaves & more',
    to: '/category/small-appliances',
    image: '/images/banners/offer-2.jpg',
  },
  {
    title: 'Free shipping',
    text: 'On orders over €150',
    to: '/shop',
    image: '/images/banners/offer-3.jpg',
  },
]

export default function PromoBanners() {
  return (
    <section className="container-store py-10">
      <div className="grid gap-4 md:grid-cols-3">
        {promos.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <Link to={p.to} className="group relative block overflow-hidden rounded-xl">
              <img
                src={p.image}
                alt=""
                className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-sand">
                <h3 className="font-semibold">{p.title}</h3>
                <p className="text-sm text-sand/80">{p.text}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
