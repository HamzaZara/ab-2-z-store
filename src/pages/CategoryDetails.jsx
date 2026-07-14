import { Link, useParams } from 'react-router-dom'
import { useMemo, useState } from 'react'
import SEO from '../components/ui/SEO'
import Breadcrumb from '../components/common/Breadcrumb'
import ProductGrid from '../components/product/ProductGrid'
import ProductFilters from '../components/product/ProductFilters'
import { categories, getCategoryBySlug } from '../data/categories'
import { products } from '../data/products'
import { filterProducts } from '../utils/productFilters'

export default function CategoryDetails() {
  const { slug } = useParams()
  const category = useMemo(() => getCategoryBySlug(slug), [slug])
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    sort: 'most-popular',
    category: slug || '',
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

  const categoryProducts = useMemo(() => {
    if (!category) return []
    return products.filter((p) => p.category === category.slug)
  }, [category])

  const popularProducts = useMemo(
    () => categoryProducts.filter((p) => p.popular).slice(0, 8),
    [categoryProducts],
  )

  const filteredPopular = useMemo(() => {
    if (!showFilters) return popularProducts
    return filterProducts(categoryProducts, { ...filters, category: category?.slug || '' }).slice(0, 12)
  }, [showFilters, popularProducts, categoryProducts, filters, category])

  const relatedCategories = useMemo(() => {
    if (!category) return []
    return categories.filter((c) => c.slug !== category.slug).slice(0, 4)
  }, [category])

  if (!category) {
    return (
      <div className="container-store py-20 text-center">
        <SEO title="Category not found" path={`/category/${slug}`} />
        <h1 className="section-title">Category not found</h1>
        <p className="section-sub mx-auto">The category you requested does not exist.</p>
        <Link to="/categories" className="btn-primary mt-6 inline-flex">
          All categories
        </Link>
      </div>
    )
  }

  return (
    <div>
      <SEO
        title={category.seo?.title?.replace(' | AB-2-Z Store', '') || category.name}
        description={category.seo?.description || category.description}
        image={category.banner || category.image}
        path={`/category/${category.slug}`}
      />

      <div className="relative overflow-hidden">
        <img
          src={category.banner || category.image}
          alt=""
          className="h-56 w-full object-cover sm:h-72 lg:h-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/40 to-ink/10" />
        <div className="container-store absolute inset-x-0 bottom-0 pb-8 pt-16 text-sand">
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{category.name}</h1>
          <p className="mt-2 max-w-2xl text-sand/80">{category.description}</p>
        </div>
      </div>

      <div className="container-store py-10">
        <Breadcrumb
          items={[
            { label: 'Categories', to: '/categories' },
            { label: category.name },
          ]}
        />

        {category.subcategories?.length > 0 && (
          <section className="mb-12">
            <h2 className="section-title text-2xl sm:text-3xl">Subcategories</h2>
            <p className="section-sub">Browse {category.name} by specialty</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {category.subcategories.map((sub) => (
                <Link
                  key={sub.id}
                  to={`/category/${category.slug}/${sub.slug}`}
                  className="group overflow-hidden rounded-xl border border-ink/8 dark:border-sand/10"
                >
                  <img
                    src={sub.image || category.image}
                    alt={sub.name}
                    className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="p-4">
                    <h3 className="font-semibold group-hover:text-copper">{sub.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-steel">{sub.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mb-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="section-title text-2xl sm:text-3xl">Popular products</h2>
              <p className="section-sub">
                {filteredPopular.length} of {categoryProducts.length} in this category
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowFilters((v) => !v)}
              >
                {showFilters ? 'Hide filters' : 'Refine'}
              </button>
              <Link to={`/shop?category=${category.slug}`} className="btn-secondary">
                View in shop
              </Link>
            </div>
          </div>

          <div className={showFilters ? 'grid gap-8 lg:grid-cols-[260px_1fr]' : ''}>
            {showFilters && (
              <ProductFilters
                filters={{ ...filters, category: category.slug }}
                setFilters={(updater) => {
                  setFilters((prev) => {
                    const next = typeof updater === 'function' ? updater(prev) : updater
                    return { ...next, category: category.slug }
                  })
                }}
                onClear={() =>
                  setFilters({
                    sort: 'most-popular',
                    category: category.slug,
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
              />
            )}
            <ProductGrid products={filteredPopular} />
          </div>
        </section>

        {relatedCategories.length > 0 && (
          <section>
            <h2 className="section-title text-2xl sm:text-3xl">Related categories</h2>
            <p className="section-sub">Explore more of the catalog</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedCategories.map((c) => (
                <Link
                  key={c.id}
                  to={`/category/${c.slug}`}
                  className="group overflow-hidden rounded-xl border border-ink/8 dark:border-sand/10"
                >
                  <img
                    src={c.image}
                    alt={c.name}
                    className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="p-3">
                    <h3 className="font-semibold group-hover:text-copper">{c.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
