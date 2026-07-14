import { motion } from 'framer-motion'
import { testimonials } from '../../data/products'
import StarRating from '../ui/StarRating'

export default function Testimonials() {
  return (
    <section className="container-store py-16">
      <h2 className="section-title">What customers say</h2>
      <p className="section-sub">Trusted by restaurants, cafés, and home cooks.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <motion.blockquote
            key={t.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-ink/8 bg-white/70 p-6 dark:border-sand/10 dark:bg-ink-soft/70"
          >
            <StarRating rating={t.rating} show={false} />
            <p className="mt-4 text-ink/90 dark:text-sand/90">“{t.text}”</p>
            <footer className="mt-5 flex items-center gap-3">
              <img src={t.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
              <div>
                <p className="font-semibold">{t.name}</p>
                <p className="text-xs text-steel">{t.role}</p>
              </div>
            </footer>
          </motion.blockquote>
        ))}
      </div>
    </section>
  )
}
