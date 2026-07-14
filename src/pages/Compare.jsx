import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FaTrash } from 'react-icons/fa'
import { toast } from 'react-toastify'
import SEO from '../components/ui/SEO'
import StarRating from '../components/ui/StarRating'
import { formatPrice } from '../utils/format'
import { removeFromCompare, clearCompare } from '../redux/slices/compareSlice'
import { addToCart } from '../redux/slices/cartSlice'
import { MAX_COMPARE } from '../constants'

export default function Compare() {
  const dispatch = useDispatch()
  const items = useSelector((s) => s.compare.items).slice(0, MAX_COMPARE)

  const allSpecKeys = Array.from(new Set(items.flatMap((p) => Object.keys(p.specifications || {}))))

  if (items.length === 0) {
    return (
      <div className="container-store py-20 text-center">
        <SEO title="Compare" path="/compare" />
        <h1 className="section-title">Compare products</h1>
        <p className="section-sub mx-auto">
          Add up to {MAX_COMPARE} products from the shop to compare specs side by side.
        </p>
        <Link to="/shop" className="btn-primary mt-6 inline-flex">
          Browse shop
        </Link>
      </div>
    )
  }

  return (
    <div className="container-store py-10">
      <SEO title="Compare" description="Compare product specifications side by side." path="/compare" />
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Compare</h1>
          <p className="section-sub">
            {items.length} of {MAX_COMPARE} products
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            dispatch(clearCompare())
            toast.info('Compare list cleared')
          }}
        >
          Clear all
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-ink/8 dark:border-sand/10">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10 dark:border-sand/10">
              <th className="sticky left-0 bg-sand/80 p-4 text-left font-semibold dark:bg-ink">Feature</th>
              {items.map((p) => (
                <th key={p.id} className="min-w-[200px] p-4 text-left align-top">
                  <Link to={`/product/${p.slug}`}>
                    <img src={p.images?.[0]} alt="" className="mb-3 h-28 w-full rounded-lg object-cover" />
                    <span className="font-semibold hover:text-copper">{p.name}</span>
                  </Link>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      className="btn-primary !px-3 !py-1.5 text-xs"
                      onClick={() => {
                        dispatch(addToCart({ product: p, quantity: 1 }))
                        toast.success('Added to cart')
                      }}
                      disabled={p.stock < 1}
                    >
                      Add to cart
                    </button>
                    <button
                      type="button"
                      className="btn-ghost text-danger"
                      aria-label="Remove"
                      onClick={() => {
                        dispatch(removeFromCompare(p.id))
                        toast.info('Removed from compare')
                      }}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-ink/8 dark:border-sand/10">
              <td className="sticky left-0 bg-white p-4 font-medium dark:bg-ink-soft">Price</td>
              {items.map((p) => (
                <td key={p.id} className="p-4 font-bold text-copper">
                  {formatPrice(p.price)}
                </td>
              ))}
            </tr>
            <tr className="border-b border-ink/8 dark:border-sand/10">
              <td className="sticky left-0 bg-white p-4 font-medium dark:bg-ink-soft">Rating</td>
              {items.map((p) => (
                <td key={p.id} className="p-4">
                  <StarRating rating={p.rating} count={p.reviewCount} />
                </td>
              ))}
            </tr>
            <tr className="border-b border-ink/8 dark:border-sand/10">
              <td className="sticky left-0 bg-white p-4 font-medium dark:bg-ink-soft">Brand</td>
              {items.map((p) => (
                <td key={p.id} className="p-4">
                  {p.brand}
                </td>
              ))}
            </tr>
            <tr className="border-b border-ink/8 dark:border-sand/10">
              <td className="sticky left-0 bg-white p-4 font-medium dark:bg-ink-soft">Stock</td>
              {items.map((p) => (
                <td key={p.id} className="p-4">
                  {p.stock > 0 ? `${p.stock} available` : 'Out of stock'}
                </td>
              ))}
            </tr>
            {allSpecKeys.map((key) => (
              <tr key={key} className="border-b border-ink/8 dark:border-sand/10">
                <td className="sticky left-0 bg-white p-4 font-medium dark:bg-ink-soft">{key}</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4 text-steel">
                    {p.specifications?.[key] || '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
