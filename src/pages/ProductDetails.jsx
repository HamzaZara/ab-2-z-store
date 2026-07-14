import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import {
  FaHeart,
  FaExchangeAlt,
  FaShareAlt,
  FaMinus,
  FaPlus,
  FaShoppingCart,
  FaLink,
  FaPrint,
  FaTruck,
  FaDownload,
} from 'react-icons/fa'
import { toast } from 'react-toastify'
import SEO from '../components/ui/SEO'
import StarRating from '../components/ui/StarRating'
import ProductGrid from '../components/product/ProductGrid'
import ProductGallery from '../components/product/ProductGallery'
import ProductStickyBar from '../components/product/ProductStickyBar'
import Breadcrumb from '../components/common/Breadcrumb'
import {
  getProductBySlug,
  getRelatedProducts,
  getFrequentlyBoughtTogether,
  reviews,
} from '../data/products'
import { getCategoryBySlug } from '../data/categories'
import { formatPrice } from '../utils/format'
import { addToCart } from '../redux/slices/cartSlice'
import { toggleWishlist, selectIsInWishlist } from '../redux/slices/wishlistSlice'
import { toggleCompare } from '../redux/slices/compareSlice'
import { addRecent } from '../redux/slices/recentSlice'
import { SITE, MAX_COMPARE } from '../constants'

const TABS = [
  'Description',
  'Features',
  'Specifications',
  'Downloads',
  'Warranty',
  'Shipping',
  'Reviews',
  'Q&A',
]

function stockLabel(stock) {
  if (stock <= 0) return { text: 'Out of stock', className: 'text-danger' }
  if (stock <= 5) return { text: `Low stock — only ${stock} left`, className: 'text-amber-600 dark:text-amber-400' }
  return { text: `In stock (${stock})`, className: 'text-success' }
}

function deliveryEstimate(daysMin = 3, daysMax = 7) {
  const start = new Date()
  start.setDate(start.getDate() + daysMin)
  const end = new Date()
  end.setDate(end.getDate() + daysMax)
  const fmt = (d) => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
  return { label: `Order today — arrives ${fmt(start)} – ${fmt(end)}`, days: `${daysMin}–${daysMax} days` }
}

function ratingBreakdown(list) {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  list.forEach((r) => {
    const star = Math.min(5, Math.max(1, Math.round(r.rating)))
    counts[star] += 1
  })
  return counts
}

export default function ProductDetails() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const product = useMemo(() => getProductBySlug(slug), [slug])
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('Description')
  const [fbtSelected, setFbtSelected] = useState([])
  const inWishlist = useSelector(selectIsInWishlist(product?.id))
  const inCompare = useSelector((s) => s.compare.items.some((i) => i.id === product?.id))
  const compareCount = useSelector((s) => s.compare.items.length)
  const recent = useSelector((s) => s.recent.items)

  useEffect(() => {
    if (product) {
      dispatch(addRecent(product))
      setQty(1)
      setTab('Description')
      setFbtSelected([])
      window.scrollTo(0, 0)
    }
  }, [product, dispatch])

  const category = product ? getCategoryBySlug(product.category) : null
  const productReviews = useMemo(
    () => (product ? reviews.filter((r) => r.productId === product.id) : []),
    [product],
  )
  const related = useMemo(() => (product ? getRelatedProducts(product) : []), [product])
  const fbt = useMemo(() => (product ? getFrequentlyBoughtTogether(product) : []), [product])
  const recentOther = recent.filter((r) => r.id !== product?.id).slice(0, 4)
  const stock = stockLabel(product?.stock ?? 0)
  const delivery = deliveryEstimate(3, 10)
  const breakdown = ratingBreakdown(productReviews)
  const qaItems = product?.qa?.length ? product.qa : product?.faqs || []
  const productUrl = product ? `${SITE.domain}/product/${product.slug}` : ''

  if (!product) {
    return (
      <div className="container-store py-20 text-center">
        <SEO title="Product not found" path={`/product/${slug}`} />
        <h1 className="section-title">Product not found</h1>
        <p className="section-sub mx-auto">This product may have been removed or the link is incorrect.</p>
        <Link to="/shop" className="btn-primary mt-6 inline-flex">
          Browse shop
        </Link>
      </div>
    )
  }

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: product.description, url: productUrl })
      } else {
        await navigator.clipboard.writeText(productUrl)
        toast.success('Link copied to clipboard')
      }
    } catch {
      try {
        await navigator.clipboard.writeText(productUrl)
        toast.success('Link copied to clipboard')
      } catch {
        toast.error('Unable to share')
      }
    }
  }

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(productUrl)
      toast.success('Product URL copied')
    } catch {
      toast.error('Unable to copy URL')
    }
  }

  const onAddCart = () => {
    dispatch(addToCart({ product, quantity: qty }))
    toast.success(`${product.name} added to cart`)
  }

  const onBuyNow = () => {
    dispatch(addToCart({ product, quantity: qty }))
    toast.success('Proceeding to checkout')
    navigate('/checkout')
  }

  const onCompare = () => {
    if (!inCompare && compareCount >= MAX_COMPARE) {
      toast.warn(`You can compare up to ${MAX_COMPARE} products`)
      return
    }
    dispatch(toggleCompare(product))
    toast.info(inCompare ? 'Removed from compare' : 'Added to compare')
  }

  const toggleFbt = (id) => {
    setFbtSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const addFbtBundle = () => {
    dispatch(addToCart({ product, quantity: 1 }))
    fbt
      .filter((p) => fbtSelected.includes(p.id))
      .forEach((p) => dispatch(addToCart({ product: p, quantity: 1 })))
    toast.success('Bundle added to cart')
  }

  const breadcrumbItems = [
    ...(category
      ? [{ label: category.name, to: `/shop?category=${category.slug}` }]
      : [{ label: 'Shop', to: '/shop' }]),
    { label: product.name },
  ]

  return (
    <div className="container-store py-10 pb-28 md:pb-10">
      <SEO
        title={product.name}
        description={product.description}
        image={product.images[0]}
        path={`/product/${product.slug}`}
        type="product"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          image: product.images,
          description: product.description,
          sku: product.sku,
          brand: { '@type': 'Brand', name: product.brand },
          aggregateRating: product.reviewCount
            ? {
                '@type': 'AggregateRating',
                ratingValue: product.rating,
                reviewCount: product.reviewCount,
              }
            : undefined,
          offers: {
            '@type': 'Offer',
            url: productUrl,
            priceCurrency: SITE.currency,
            price: product.price,
            availability:
              product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
          },
        }}
      />

      <Breadcrumb items={breadcrumbItems} />

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />

        <div>
          <p className="text-xs uppercase tracking-wide text-steel">{product.brand}</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink dark:text-sand sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StarRating rating={product.rating} count={product.reviewCount} />
            <span className="text-sm text-steel">SKU: {product.sku}</span>
          </div>

          <div className="mt-5 flex items-end gap-3">
            <p className="text-3xl font-bold text-copper">{formatPrice(product.price)}</p>
            {product.compareAtPrice > product.price && (
              <p className="text-lg text-steel line-through">{formatPrice(product.compareAtPrice)}</p>
            )}
            {product.discount > 0 && (
              <span className="badge bg-copper/15 text-copper">-{product.discount}%</span>
            )}
          </div>

          <p className="mt-4 text-steel dark:text-mist/80">{product.description}</p>

          <p className={`mt-4 text-sm font-medium ${stock.className}`}>{stock.text}</p>
          <p className="mt-2 flex items-start gap-2 text-sm text-steel">
            <FaTruck className="mt-0.5 shrink-0 text-copper" aria-hidden />
            <span>
              {delivery.label}
              <span className="block text-xs">({delivery.days})</span>
            </span>
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-md border border-ink/15 dark:border-sand/20">
              <button
                type="button"
                className="btn-ghost px-3"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                disabled={product.stock < 1}
              >
                <FaMinus />
              </button>
              <span className="min-w-[2.5rem] text-center font-semibold" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                className="btn-ghost px-3"
                onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                aria-label="Increase quantity"
                disabled={product.stock < 1}
              >
                <FaPlus />
              </button>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={onAddCart}
              disabled={product.stock < 1}
              aria-label="Add to cart"
            >
              <FaShoppingCart /> Add to Cart
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={onBuyNow}
              disabled={product.stock < 1}
              aria-label="Buy now"
            >
              Buy Now
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              className={`btn-ghost ${inWishlist ? 'text-danger' : ''}`}
              onClick={() => {
                dispatch(toggleWishlist(product))
                toast.info(inWishlist ? 'Removed from wishlist' : 'Added to wishlist')
              }}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={inWishlist}
            >
              <FaHeart /> Wishlist
            </button>
            <button
              type="button"
              className={`btn-ghost ${inCompare ? 'text-copper' : ''}`}
              onClick={onCompare}
              aria-label={inCompare ? 'Remove from compare' : 'Add to compare'}
              aria-pressed={inCompare}
            >
              <FaExchangeAlt /> Compare
            </button>
            <button type="button" className="btn-ghost" onClick={share} aria-label="Share product">
              <FaShareAlt /> Share
            </button>
            <button type="button" className="btn-ghost" onClick={copyUrl} aria-label="Copy product URL">
              <FaLink /> Copy link
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => window.print()}
              aria-label="Print this page"
            >
              <FaPrint /> Print
            </button>
          </div>

          <dl className="mt-8 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-steel">Warranty</dt>
              <dd className="font-medium">{product.warranty}</dd>
            </div>
            <div>
              <dt className="text-steel">Type</dt>
              <dd className="font-medium capitalize">{product.type}</dd>
            </div>
            {product.voltage && (
              <div>
                <dt className="text-steel">Voltage</dt>
                <dd className="font-medium">{product.voltage}</dd>
              </div>
            )}
            {product.capacity && (
              <div>
                <dt className="text-steel">Capacity</dt>
                <dd className="font-medium">{product.capacity}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div className="mt-14">
        <div
          className="flex flex-wrap gap-2 border-b border-ink/10 dark:border-sand/10"
          role="tablist"
          aria-label="Product information"
        >
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-semibold transition ${
                tab === t
                  ? 'border-b-2 border-copper text-copper'
                  : 'text-steel hover:text-ink dark:hover:text-sand'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <motion.div
          key={tab}
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-8"
        >
          {tab === 'Description' && (
            <p className="max-w-3xl leading-relaxed text-steel dark:text-mist/80">{product.description}</p>
          )}
          {tab === 'Features' && (
            <ul className="max-w-2xl list-disc space-y-2 pl-5 text-steel">
              {(product.features || []).length === 0 && <li>No features listed.</li>}
              {(product.features || []).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          {tab === 'Specifications' && (
            <table className="w-full max-w-xl text-left text-sm">
              <tbody>
                {Object.entries(product.specifications || {}).map(([key, value]) => (
                  <tr key={key} className="border-b border-ink/8 dark:border-sand/10">
                    <th className="py-3 pr-4 font-medium text-ink dark:text-sand">{key}</th>
                    <td className="py-3 text-steel">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'Downloads' && (
            <ul className="max-w-lg space-y-3">
              {(product.downloads || []).length === 0 && (
                <li className="text-steel">No downloads available.</li>
              )}
              {(product.downloads || []).map((d) => (
                <li key={d.name}>
                  <a
                    href={d.url || '#'}
                    className="inline-flex items-center gap-2 font-medium text-copper hover:underline"
                    download={d.url && d.url !== '#' ? true : undefined}
                  >
                    <FaDownload aria-hidden /> {d.name}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {tab === 'Warranty' && (
            <p className="max-w-2xl leading-relaxed text-steel dark:text-mist/80">{product.warranty}</p>
          )}
          {tab === 'Shipping' && (
            <div className="max-w-2xl space-y-3 text-steel dark:text-mist/80">
              <p>{product.shipping}</p>
              <p className="text-sm">{delivery.label}</p>
              <p className="text-sm">
                Free shipping on orders over {formatPrice(SITE.freeShippingThreshold)}. Flat rate{' '}
                {formatPrice(SITE.flatShipping)}; express {formatPrice(SITE.expressShipping)}.
              </p>
            </div>
          )}
          {tab === 'Reviews' && (
            <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
              <div>
                <p className="text-3xl font-bold text-ink dark:text-sand">{product.rating}</p>
                <StarRating rating={product.rating} count={product.reviewCount} />
                <div className="mt-4 space-y-2">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = breakdown[star]
                    const total = productReviews.length || 1
                    const pct = Math.round((count / total) * 100)
                    return (
                      <div key={star} className="flex items-center gap-2 text-xs">
                        <span className="w-6 shrink-0">{star}★</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10 dark:bg-sand/15">
                          <div className="h-full rounded-full bg-copper" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-6 text-right text-steel">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
              <div className="space-y-6">
                {productReviews.length === 0 && <p className="text-steel">No reviews yet for this product.</p>}
                {productReviews.map((r) => (
                  <article key={r.id} className="rounded-xl border border-ink/8 p-5 dark:border-sand/10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">{r.user}</p>
                      <StarRating rating={r.rating} show={false} />
                    </div>
                    <p className="mt-1 font-medium">{r.title}</p>
                    <p className="mt-2 text-sm text-steel">{r.comment}</p>
                    {r.photos?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {r.photos.map((src) => (
                          <img
                            key={src}
                            src={src}
                            alt={`Review photo by ${r.user}`}
                            className="h-16 w-16 rounded-md object-cover"
                          />
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-xs text-steel">{r.date}</p>
                    {r.adminReply && (
                      <p className="mt-3 rounded-md bg-sand/60 p-3 text-sm dark:bg-ink-soft">
                        <span className="font-semibold text-copper">AB-2-Z: </span>
                        {r.adminReply}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
          {tab === 'Q&A' && (
            <div className="max-w-2xl space-y-4">
              {qaItems.length === 0 && <p className="text-steel">No questions yet for this product.</p>}
              {qaItems.map((f) => (
                <div key={f.q} className="rounded-lg border border-ink/8 p-4 dark:border-sand/10">
                  <p className="font-semibold">{f.q}</p>
                  <p className="mt-2 text-sm text-steel">{f.a}</p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {fbt.length > 0 && (
        <section className="mt-6 rounded-xl border border-ink/10 p-5 dark:border-sand/10">
          <h2 className="section-title text-2xl sm:text-3xl">Frequently bought together</h2>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <img src={product.images[0]} alt="" className="h-20 w-20 rounded-md object-cover" />
              <span className="text-sm font-medium">{product.name}</span>
            </div>
            {fbt.map((item) => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="text-steel">+</span>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={fbtSelected.includes(item.id)}
                    onChange={() => toggleFbt(item.id)}
                    aria-label={`Include ${item.name}`}
                  />
                  <img src={item.images[0]} alt="" className="h-20 w-20 rounded-md object-cover" />
                  <span className="max-w-[10rem] text-sm font-medium">{item.name}</span>
                </label>
              </div>
            ))}
          </div>
          <button type="button" className="btn-primary mt-6" onClick={addFbtBundle}>
            Add selected to cart
          </button>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="section-title text-2xl sm:text-3xl">Related products</h2>
          <div className="mt-6">
            <ProductGrid products={related} />
          </div>
        </section>
      )}

      {recentOther.length > 0 && (
        <section className="mt-14">
          <h2 className="section-title text-2xl sm:text-3xl">Recently viewed</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentOther.map((item) => (
              <Link key={item.id} to={`/product/${item.slug}`} className="card-interactive flex gap-3 p-3">
                <img src={item.image} alt="" className="h-20 w-20 rounded-md object-cover" />
                <div>
                  <p className="line-clamp-2 text-sm font-semibold">{item.name}</p>
                  <p className="mt-1 text-copper">{formatPrice(item.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <ProductStickyBar product={product} qty={qty} onAddCart={onAddCart} onBuyNow={onBuyNow} />
    </div>
  )
}
