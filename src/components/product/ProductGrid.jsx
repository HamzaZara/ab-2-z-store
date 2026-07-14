import ProductCard from './ProductCard'
import { ProductSkeleton } from '../ui/Skeleton'

export default function ProductGrid({ products, loading }) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (!products?.length) {
    return (
      <div className="rounded-xl border border-dashed border-ink/20 px-6 py-16 text-center dark:border-sand/20">
        <p className="text-lg font-semibold">No products found</p>
        <p className="mt-2 text-steel">Try adjusting filters or search terms.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
