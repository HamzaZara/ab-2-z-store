import { Link } from 'react-router-dom'
import ProductGrid from '../product/ProductGrid'

export default function ProductSection({ title, subtitle, products, to = '/shop' }) {
  return (
    <section className="container-store py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </div>
        <Link to={to} className="text-sm font-semibold text-copper hover:underline">
          View all →
        </Link>
      </div>
      <ProductGrid products={products} />
    </section>
  )
}
