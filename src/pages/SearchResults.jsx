import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import ProductGrid from '../components/product/ProductGrid'
import ProductFilters from '../components/product/ProductFilters'
import { products } from '../data/products'
import { filterProducts } from '../utils/productFilters'

export default function SearchResults() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const [filters, setFilters] = useState({ query: q, sort: 'newest' })

  useEffect(() => {
    setFilters((f) => ({ ...f, query: q }))
  }, [q])

  const results = useMemo(() => filterProducts(products, { ...filters, query: q }), [filters, q])

  return (
    <div className="container-store py-10">
      <SEO title={`Search: ${q}`} path={`/search?q=${encodeURIComponent(q)}`} />
      <h1 className="section-title">Search results</h1>
      <p className="section-sub">
        {results.length} results for “{q}”
      </p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <ProductFilters filters={filters} setFilters={setFilters} />
        <ProductGrid products={results} />
      </div>
    </div>
  )
}
