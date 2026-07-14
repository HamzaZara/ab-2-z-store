import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FaHeart, FaExchangeAlt, FaShoppingCart, FaEye } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { addToCart } from '../../redux/slices/cartSlice'
import { toggleWishlist, selectIsInWishlist } from '../../redux/slices/wishlistSlice'
import { toggleCompare } from '../../redux/slices/compareSlice'
import { MAX_COMPARE } from '../../constants'
import { formatPrice } from '../../utils/format'
import StarRating from '../ui/StarRating'

export default function ProductCard({ product }) {
  const dispatch = useDispatch()
  const inWishlist = useSelector(selectIsInWishlist(product.id))
  const inCompare = useSelector((s) => s.compare.items.some((i) => i.id === product.id))
  const compareCount = useSelector((s) => s.compare.items.length)

  const onAdd = () => {
    dispatch(addToCart({ product, quantity: 1 }))
    toast.success(`${product.name} added to cart`)
  }

  const onCompare = () => {
    if (!inCompare && compareCount >= MAX_COMPARE) {
      toast.warn(`You can compare up to ${MAX_COMPARE} products`)
      return
    }
    dispatch(toggleCompare(product))
    toast.info(inCompare ? 'Removed from compare' : 'Added to compare')
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.35 }}
      className="card-interactive group flex flex-col"
    >
      <div className="relative overflow-hidden">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        {product.discount > 0 && (
          <span className="badge absolute left-3 top-3 bg-copper text-white">-{product.discount}%</span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="badge absolute left-3 top-10 bg-ink/80 text-white">Low stock</span>
        )}
        <div className="absolute right-3 top-3 flex flex-col gap-2 opacity-100 transition sm:translate-x-2 sm:opacity-0 sm:group-hover:translate-x-0 sm:group-hover:opacity-100">
          <button
            type="button"
            aria-label="Wishlist"
            onClick={() => {
              dispatch(toggleWishlist(product))
              toast.info(inWishlist ? 'Removed from wishlist' : 'Added to wishlist')
            }}
            className={`rounded-full bg-white/95 p-2 shadow dark:bg-ink ${inWishlist ? 'text-danger' : 'text-ink dark:text-sand'}`}
          >
            <FaHeart />
          </button>
          <button
            type="button"
            aria-label="Compare"
            onClick={onCompare}
            className={`rounded-full bg-white/95 p-2 shadow dark:bg-ink ${inCompare ? 'text-copper' : 'text-ink dark:text-sand'}`}
          >
            <FaExchangeAlt />
          </button>
          <Link
            to={`/product/${product.slug}`}
            aria-label="Quick view"
            className="rounded-full bg-white/95 p-2 text-ink shadow dark:bg-ink dark:text-sand"
          >
            <FaEye />
          </Link>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs uppercase tracking-wide text-steel">{product.brand}</p>
        <Link to={`/product/${product.slug}`} className="line-clamp-2 font-semibold hover:text-copper">
          {product.name}
        </Link>
        <StarRating rating={product.rating} count={product.reviewCount} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-lg font-bold text-copper">{formatPrice(product.price)}</p>
            {product.compareAtPrice > product.price && (
              <p className="text-xs text-steel line-through">{formatPrice(product.compareAtPrice)}</p>
            )}
          </div>
          <button type="button" onClick={onAdd} className="btn-primary !px-3 !py-2" disabled={product.stock < 1}>
            <FaShoppingCart />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
