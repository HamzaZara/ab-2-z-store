import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'

const slides = [
  {
    id: 1,
    title: 'Equip kitchens that perform',
    subtitle: 'Commercial pizza ovens, dough machines, and freezers built for service.',
    image: '/images/banners/hero-1.jpg',
    cta: 'Shop Now',
    to: '/shop',
    secondary: 'Explore Categories',
    secondaryTo: '/categories',
  },
  {
    id: 2,
    title: 'Home essentials, elevated',
    subtitle: 'Rice cookers, microwaves, knives, and décor for everyday cooking.',
    image: '/images/banners/hero-2.jpg',
    cta: 'View Products',
    to: '/shop?sort=newest',
    secondary: 'See Deals',
    secondaryTo: '/deals',
  },
  {
    id: 3,
    title: 'Flash savings this week',
    subtitle: 'Limited-time discounts on mixers, ovens, and culinary tools.',
    image: '/images/banners/hero-3.jpg',
    cta: 'Shop Deals',
    to: '/deals',
    secondary: 'Best Sellers',
    secondaryTo: '/shop?sort=rating',
  },
]

export default function HeroSlider() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000)
    return () => clearInterval(id)
  }, [])

  const slide = slides[index]

  return (
    <section className="relative h-[min(88vh,760px)] min-h-[480px] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0"
        >
          <img src={slide.image} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/55 to-ink/20" />
        </motion.div>
      </AnimatePresence>

      <div className="container-store relative z-10 flex h-full flex-col justify-center py-16 text-sand">
        <motion.p
          key={`brand-${slide.id}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl"
        >
          AB-2-Z
        </motion.p>
        <motion.h1
          key={`title-${slide.id}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-3 max-w-xl text-2xl font-medium sm:text-3xl"
        >
          {slide.title}
        </motion.h1>
        <motion.p
          key={`sub-${slide.id}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mt-3 max-w-lg text-sand/80"
        >
          {slide.subtitle}
        </motion.p>
        <motion.div
          key={`cta-${slide.id}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.26 }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Link to={slide.to} className="btn-primary">
            {slide.cta}
          </Link>
          <Link to={slide.secondaryTo} className="btn-secondary !border-sand/30 !bg-transparent !text-sand">
            {slide.secondary}
          </Link>
        </motion.div>
      </div>

      <div className="absolute bottom-6 right-6 z-10 flex gap-2">
        <button
          type="button"
          aria-label="Previous"
          className="rounded-full bg-sand/20 p-3 text-sand backdrop-blur hover:bg-copper"
          onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
        >
          <FaChevronLeft />
        </button>
        <button
          type="button"
          aria-label="Next"
          className="rounded-full bg-sand/20 p-3 text-sand backdrop-blur hover:bg-copper"
          onClick={() => setIndex((i) => (i + 1) % slides.length)}
        >
          <FaChevronRight />
        </button>
      </div>
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition ${i === index ? 'w-8 bg-copper' : 'w-2 bg-sand/50'}`}
          />
        ))}
      </div>
    </section>
  )
}
