import { Link } from 'react-router-dom'
import { FaShoppingCart } from 'react-icons/fa'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import { addToCart } from '../../redux/slices/cartSlice'
import { formatPrice } from '../../utils/format'
import StarRating from '../ui/StarRating'

export default function ProductListRow({ product }) {
  const dispatch = useDispatch()

  const onAdd = () => {
    dispatch(addToCart({ product, quantity: 1 }))
    toast.success(`${product.name} added to cart`)
  }

  return (
    <article className="card-interactive flex flex-col gap-4 p-3 sm:flex-row sm:items-center">
      <Link to={`/product/${product.slug}`} className="shrink-0">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-28 w-full rounded-md object-cover sm:h-24 sm:w-24"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wide text-steel">{product.brand}</p>
        <Link to={`/product/${product.slug}`} className="font-semibold hover:text-copper">
          {product.name}
        </Link>
        <div className="mt-1">
          <StarRating rating={product.rating} count={product.reviewCount} />
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-steel">{product.description}</p>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
        <div className="text-right">
          <p className="text-lg font-bold text-copper">{formatPrice(product.price)}</p>
          {product.compareAtPrice > product.price && (
            <p className="text-xs text-steel line-through">{formatPrice(product.compareAtPrice)}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="btn-primary !px-3 !py-2"
          disabled={product.stock < 1}
          aria-label={`Add ${product.name} to cart`}
        >
          <FaShoppingCart />
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </article>
  )
}
