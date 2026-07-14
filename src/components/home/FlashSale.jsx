import { useEffect, useState } from 'react'
import ProductCard from '../product/ProductCard'

function useCountdown(hours = 18) {
  const [left, setLeft] = useState(hours * 3600)
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [])
  const h = String(Math.floor(left / 3600)).padStart(2, '0')
  const m = String(Math.floor((left % 3600) / 60)).padStart(2, '0')
  const s = String(left % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
}

export default function FlashSale({ products }) {
  const time = useCountdown(26)

  return (
    <section className="bg-ink py-14 text-sand">
      <div className="container-store">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">Flash Sale</h2>
            <p className="mt-2 text-sand/70">Hurry — prices reset when the timer hits zero.</p>
          </div>
          <div className="rounded-lg bg-copper px-4 py-2 font-mono text-xl font-bold tracking-widest">
            {time}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 [&_.card-interactive]:bg-ink-soft [&_.card-interactive]:text-sand">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}
