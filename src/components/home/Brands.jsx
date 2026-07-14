import { brands } from '../../data/products'

export default function Brands() {
  return (
    <section className="border-y border-ink/8 bg-white/50 py-12 dark:border-sand/10 dark:bg-ink-soft/30">
      <div className="container-store">
        <h2 className="text-center text-sm font-semibold uppercase tracking-[0.2em] text-steel">
          Brands we carry
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 md:gap-10">
          {brands.map((b) => (
            <img
              key={b.id}
              src={b.logo}
              alt={b.name}
              className="h-12 w-auto opacity-80 transition hover:opacity-100 grayscale hover:grayscale-0"
              loading="lazy"
            />
          ))}
        </div>
      </div>
    </section>
  )
}
