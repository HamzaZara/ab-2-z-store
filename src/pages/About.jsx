import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SEO from '../components/ui/SEO'
import { SITE } from '../constants'

export default function About() {
  return (
    <div>
      <SEO
        title="About"
        description={`Learn the story behind ${SITE.name} — commercial kitchen and home essentials from Dublin.`}
        path="/about"
      />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink-soft to-copper/40" />
        <div className="container-store relative py-20 text-sand">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-semibold sm:text-5xl"
          >
            AB-2-Z <span className="text-copper">Store</span>
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 max-w-xl text-lg text-sand/80"
          >
            {SITE.tagline}. Built for chefs, cafés, and home cooks who want reliable gear without the guesswork.
          </motion.p>
        </div>
      </section>

      <div className="container-store space-y-14 py-14">
        <section className="max-w-3xl">
          <h2 className="section-title text-2xl sm:text-3xl">Our story</h2>
          <p className="mt-4 leading-relaxed text-steel dark:text-mist/80">
            AB-2-Z Store started with a simple idea: make professional kitchen equipment and everyday home
            essentials easier to find in one place. Based in Dublin, Ireland, we source ovens, dough machines,
            freezers, cookware, and accessories that stand up to real use — from busy dinner service to weekend
            baking at home.
          </p>
          <p className="mt-4 leading-relaxed text-steel dark:text-mist/80">
            We focus on clear product specs, honest pricing, and support you can reach. Whether you are outfitting
            a restaurant prep line or upgrading a family kitchen, we want every order to feel straightforward
            from browse to delivery.
          </p>
        </section>

        <section className="grid gap-8 sm:grid-cols-3">
          {[
            ['Performance first', 'We prioritise durable commercial and domestic equipment with transparent specifications.'],
            ['Dublin-rooted', 'Local presence in Ireland with shipping guidance and responsive customer support.'],
            ['A to Z selection', 'From pizza ovens to utensils — curated categories that cover the full kitchen journey.'],
          ].map(([title, text], i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <h3 className="text-lg font-semibold text-copper">{title}</h3>
              <p className="mt-2 text-sm text-steel">{text}</p>
            </motion.div>
          ))}
        </section>

        <section className="rounded-xl border border-ink/8 p-8 dark:border-sand/10">
          <h2 className="text-xl font-semibold">Get in touch</h2>
          <p className="mt-2 text-steel">
            Email{' '}
            <a href={`mailto:${SITE.email}`} className="text-copper hover:underline">
              {SITE.email}
            </a>{' '}
            or call{' '}
            <a href={`tel:${SITE.phone}`} className="text-copper hover:underline">
              {SITE.phoneDisplay}
            </a>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-primary">
              Shop now
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
