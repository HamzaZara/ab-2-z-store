import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FaTh, FaList, FaFilter, FaTimes, FaSpinner } from 'react-icons/fa'
import SEO from '../components/ui/SEO'
import ProductGrid from '../components/product/ProductGrid'
import ProductFilters from '../components/product/ProductFilters'
import ProductListRow from '../components/product/ProductListRow'
import { products } from '../data/products'
import { filterProducts } from '../utils/productFilters'

const PAGE_SIZE = 12

const defaultFiltersFromParams = (params) => ({
  sort: params.get('sort') || 'newest',
  category: params.get('category') || '',
  subcategory: params.get('subcategory') || '',
  query: params.get('q') || '',
  type: params.get('type') || '',
  brand: [],
  minPrice: '',
  maxPrice: '',
  availability: '',
  discount: '',
  rating: '',
  capacity: '',
  voltage: '',
  power: '',
})

export default function Shop() {
  const [params] = useSearchParams()
  const [filters, setFilters] = useState(() => defaultFiltersFromParams(params))
  const [page, setPage] = useState(1)
  const [view, setView] = useState('grid')
  const [infinite, setInfinite] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const sentinelRef = useRef(null)

  useEffect(() => {
    setFilters((f) => ({
      ...f,
      sort: params.get('sort') || 'newest',
      category: params.get('category') || '',
      subcategory: params.get('subcategory') || '',
      query: params.get('q') || '',
      type: params.get('type') || '',
    }))
    setPage(1)
    setVisibleCount(PAGE_SIZE)
  }, [params])

  const filtered = useMemo(() => filterProducts(products, filters), [filters])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  const pageItems = useMemo(() => {
    if (infinite) return filtered.slice(0, visibleCount)
    return filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  }, [filtered, infinite, visibleCount, page])

  const hasActiveFilters = Boolean(
    filters.category ||
      filters.subcategory ||
      filters.query ||
      filters.type ||
      (Array.isArray(filters.brand) ? filters.brand.length : filters.brand) ||
      filters.minPrice !== '' ||
      filters.maxPrice !== '' ||
      filters.availability ||
      filters.discount ||
      filters.rating ||
      filters.capacity ||
      filters.voltage ||
      filters.power,
  )

  const applyFilters = (updater) => {
    setPage(1)
    setVisibleCount(PAGE_SIZE)
    setFilters(updater)
  }

  const clearFilters = () => {
    setPage(1)
    setVisibleCount(PAGE_SIZE)
    setFilters({
      sort: 'newest',
      category: '',
      subcategory: '',
      query: '',
      type: '',
      brand: [],
      minPrice: '',
      maxPrice: '',
      availability: '',
      discount: '',
      rating: '',
      capacity: '',
      voltage: '',
      power: '',
    })
  }

  useEffect(() => {
    if (!infinite) return undefined
    const el = sentinelRef.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && visibleCount < filtered.length) {
          setVisibleCount((n) => Math.min(n + PAGE_SIZE, filtered.length))
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [infinite, visibleCount, filtered.length])

  const filterPanel = (
    <ProductFilters filters={filters} setFilters={applyFilters} onClear={clearFilters} />
  )

  return (
    <div className="container-store py-10">
      <SEO title="Shop" description="Browse commercial kitchen and home products." path="/shop" />

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Shop</h1>
          <p className="section-sub">
            Showing {pageItems.length} of {filtered.length} products
            {filters.query ? ` for “${filters.query}”` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn-secondary lg:hidden"
            onClick={() => setFiltersOpen(true)}
            aria-label="Open filters"
          >
            <FaFilter /> Filters
          </button>
          {hasActiveFilters && (
            <button type="button" className="btn-ghost text-sm" onClick={clearFilters}>
              Clear filters
            </button>
          )}
          <select
            className="input-field w-auto"
            value={filters.sort || 'newest'}
            onChange={(e) => applyFilters((f) => ({ ...f, sort: e.target.value }))}
            aria-label="Sort products"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="best-selling">Best selling</option>
            <option value="most-popular">Most popular</option>
            <option value="highest-rated">Highest rated</option>
            <option value="rating">Rating</option>
            <option value="alphabetical">Alphabetical</option>
            <option value="a-z">A–Z</option>
            <option value="discount">Discount</option>
          </select>
          <div className="flex rounded-md border border-ink/15 dark:border-sand/20">
            <button
              type="button"
              className={`btn-ghost px-3 ${view === 'grid' ? 'text-copper' : ''}`}
              onClick={() => setView('grid')}
              aria-label="Grid view"
              aria-pressed={view === 'grid'}
            >
              <FaTh />
            </button>
            <button
              type="button"
              className={`btn-ghost px-3 ${view === 'list' ? 'text-copper' : ''}`}
              onClick={() => setView('list')}
              aria-label="List view"
              aria-pressed={view === 'list'}
            >
              <FaList />
            </button>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-steel">
            <input
              type="checkbox"
              checked={infinite}
              onChange={(e) => {
                setInfinite(e.target.checked)
                setPage(1)
                setVisibleCount(PAGE_SIZE)
              }}
            />
            Infinite scroll
          </label>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <div className="hidden lg:block">{filterPanel}</div>

        <div>
          {view === 'grid' ? (
            <ProductGrid products={pageItems} />
          ) : (
            <div className="space-y-3">
              {pageItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-ink/20 px-6 py-16 text-center dark:border-sand/20">
                  <p className="text-lg font-semibold">No products found</p>
                  <p className="mt-2 text-steel">Try adjusting filters or search terms.</p>
                </div>
              ) : (
                pageItems.map((p) => <ProductListRow key={p.id} product={p} />)
              )}
            </div>
          )}

          {infinite ? (
            <div ref={sentinelRef} className="mt-8 flex justify-center py-4">
              {visibleCount < filtered.length ? (
                <p className="flex items-center gap-2 text-sm text-steel">
                  <FaSpinner className="animate-spin" aria-hidden /> Loading more…
                </p>
              ) : (
                filtered.length > 0 && <p className="text-sm text-steel">You&apos;ve reached the end</p>
              )}
            </div>
          ) : (
            totalPages > 1 && (
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  className="btn-ghost"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setPage(i + 1)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className={`h-10 w-10 rounded-md text-sm font-semibold ${
                      page === i + 1 ? 'bg-copper text-white' : 'bg-white dark:bg-ink-soft'
                    }`}
                    aria-label={`Page ${i + 1}`}
                    aria-current={page === i + 1 ? 'page' : undefined}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  type="button"
                  className="btn-ghost"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                >
                  Next
                </button>
              </div>
            )
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button
            type="button"
            className="absolute inset-0 bg-ink/50"
            onClick={() => setFiltersOpen(false)}
            aria-label="Close filters overlay"
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(100%,320px)] flex-col bg-sand shadow-xl dark:bg-ink">
            <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3 dark:border-sand/10">
              <h2 className="font-semibold">Filters</h2>
              <button
                type="button"
                className="btn-ghost !p-2"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close filters"
              >
                <FaTimes />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filterPanel}</div>
            <div className="border-t border-ink/10 p-4 dark:border-sand/10">
              <button type="button" className="btn-primary w-full" onClick={() => setFiltersOpen(false)}>
                Show {filtered.length} results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
