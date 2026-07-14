import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SEO from '../../components/ui/SEO'
import { products } from '../../data/products'
import { formatPrice } from '../../utils/format'

export default function RecentViewed() {
  const recent = useSelector((s) => s.recent.items)
  const list = products.filter((p) => recent.some((r) => r.id === p.id))

  return (
    <>
      <SEO title="Recently viewed" path="/account/recent" />
      <h1 className="section-title">Recently viewed</h1>
      {list.length === 0 ? (
        <p className="mt-4 text-steel">No recently viewed products yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((p) => (
            <li key={p.id} className="card-interactive flex items-center gap-3 p-3">
              <img src={p.images[0]} alt="" className="h-16 w-16 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <Link to={`/product/${p.slug}`} className="font-medium hover:text-copper">
                  {p.name}
                </Link>
                <p className="text-sm text-copper">{formatPrice(p.price)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
