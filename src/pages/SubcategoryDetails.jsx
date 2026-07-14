import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import Breadcrumb from '../components/common/Breadcrumb'
import ProductGrid from '../components/product/ProductGrid'
import { getCategoryBySlug, getSubcategoryBySlug } from '../data/categories'
import { products } from '../data/products'

const PAGE_SIZE = 8

export default function SubcategoryDetails() {
  const { slug, subSlug } = useParams()
  const [page, setPage] = useState(1)

  const category = useMemo(() => getCategoryBySlug(slug), [slug])
  const subcategory = useMemo(
    () => (category ? getSubcategoryBySlug(slug, subSlug) : null),
    [category, slug, subSlug],
  )

  const filtered = useMemo(() => {
    if (!category || !subcategory) return []
    return products.filter(
      (p) => p.category === category.slug && p.subcategory === subcategory.slug,
    )
  }, [category, subcategory])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  )

  if (!category || !subcategory) {
    return (
      <div className="container-store py-20 text-center">
        <SEO title="Subcategory not found" path={`/category/${slug}/${subSlug}`} />
        <h1 className="section-title">Subcategory not found</h1>
        <p className="section-sub mx-auto">
          This subcategory does not exist or the link may be outdated.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {category ? (
            <Link to={`/category/${category.slug}`} className="btn-primary">
              Back to {category.name}
            </Link>
          ) : (
            <Link to="/categories" className="btn-primary">
              All categories
            </Link>
          )}
        </div>
      </div>
    )
  }

  const seoTitle = subcategory.name
  const seoDescription =
    subcategory.description || `Shop ${subcategory.name} in ${category.name} at AB-2-Z Store.`

  return (
    <div>
      <SEO
        title={seoTitle}
        description={seoDescription}
        image={subcategory.image || category.banner || category.image}
        path={`/category/${category.slug}/${subcategory.slug}`}
      />

      <div className="relative overflow-hidden">
        <img
          src={subcategory.image || category.banner || category.image}
          alt=""
          className="h-48 w-full object-cover sm:h-64"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/40 to-ink/10" />
        <div className="container-store absolute inset-x-0 bottom-0 pb-8 pt-12 text-sand">
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{subcategory.name}</h1>
          {subcategory.description && (
            <p className="mt-2 max-w-2xl text-sand/80">{subcategory.description}</p>
          )}
        </div>
      </div>

      <div className="container-store py-10">
        <Breadcrumb
          items={[
            { label: 'Categories', to: '/categories' },
            { label: category.name, to: `/category/${category.slug}` },
            { label: subcategory.name },
          ]}
        />

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="section-title text-2xl sm:text-3xl">Products</h2>
            <p className="section-sub">{filtered.length} item{filtered.length === 1 ? '' : 's'}</p>
          </div>
          <Link
            to={`/shop?category=${category.slug}&subcategory=${subcategory.slug}`}
            className="btn-secondary"
          >
            View in shop
          </Link>
        </div>

        {filtered.length === 0 ? (
          <p className="py-12 text-center text-steel">No products in this subcategory yet.</p>
        ) : (
          <>
            <ProductGrid products={pageItems} />
            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span className="px-3 text-sm text-steel">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
