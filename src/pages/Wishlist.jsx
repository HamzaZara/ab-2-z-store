import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FaHeart, FaShareAlt, FaShoppingCart, FaTrash } from 'react-icons/fa'
import { toast } from 'react-toastify'
import SEO from '../components/ui/SEO'
import { formatPrice } from '../utils/format'
import { getProductById } from '../data/products'
import { addToCart } from '../redux/slices/cartSlice'
import { removeFromWishlist, clearWishlist } from '../redux/slices/wishlistSlice'
import { SITE } from '../constants'

export default function Wishlist() {
  const dispatch = useDispatch()
  const items = useSelector((s) => s.wishlist.items)
  const [selected, setSelected] = useState([])

  const moveToCart = (item) => {
    const product = getProductById(item.id)
    if (!product) {
      toast.error('Product no longer available')
      return
    }
    if (product.stock < 1) {
      toast.error('Out of stock')
      return
    }
    dispatch(addToCart({ product, quantity: 1 }))
    dispatch(removeFromWishlist(item.id))
    setSelected((ids) => ids.filter((id) => id !== item.id))
    toast.success(`${product.name} moved to cart`)
  }

  const toggleSelect = (id) => {
    setSelected((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))
  }

  const toggleSelectAll = () => {
    if (selected.length === items.length) setSelected([])
    else setSelected(items.map((i) => i.id))
  }

  const bulkRemove = () => {
    if (selected.length === 0) return
    selected.forEach((id) => dispatch(removeFromWishlist(id)))
    setSelected([])
    toast.info(`Removed ${selected.length} item${selected.length === 1 ? '' : 's'}`)
  }

  const shareWishlist = async () => {
    const names = items.map((i) => i.name).join(', ')
    const url = `${window.location.origin}/wishlist`
    const shareData = {
      title: `${SITE.name} Wishlist`,
      text: `My wishlist (${items.length}): ${names}`,
      url,
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
        return
      }
      await navigator.clipboard.writeText(`${shareData.text}\n${url}`)
      toast.success('Wishlist link copied')
    } catch (err) {
      if (err?.name === 'AbortError') return
      try {
        await navigator.clipboard.writeText(url)
        toast.success('Wishlist URL copied')
      } catch {
        toast.error('Unable to share wishlist')
      }
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-store py-20 text-center">
        <SEO title="Wishlist" path="/wishlist" />
        <FaHeart className="mx-auto text-4xl text-copper/40" />
        <h1 className="section-title mt-4">Your wishlist is empty</h1>
        <p className="section-sub mx-auto">Save products you love and move them to cart anytime.</p>
        <Link to="/shop" className="btn-primary mt-6 inline-flex">
          Browse shop
        </Link>
      </div>
    )
  }

  return (
    <div className="container-store py-10">
      <SEO title="Wishlist" description="Items you saved for later." path="/wishlist" />
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Wishlist ({items.length})</h1>
          <p className="section-sub">
            {items.length} saved item{items.length === 1 ? '' : 's'}
            {selected.length > 0 ? ` · ${selected.length} selected` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={shareWishlist}>
            <FaShareAlt className="mr-1 inline" /> Share
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              dispatch(clearWishlist())
              setSelected([])
              toast.info('Wishlist cleared')
            }}
          >
            Clear wishlist
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={selected.length === items.length && items.length > 0}
            onChange={toggleSelectAll}
          />
          Select all
        </label>
        {selected.length > 0 && (
          <button type="button" className="font-semibold text-danger" onClick={bulkRemove}>
            Remove selected ({selected.length})
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <article key={item.id} className="card-interactive relative flex flex-col">
            <label className="absolute left-3 top-3 z-10 rounded bg-white/95 p-1.5 shadow dark:bg-ink">
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={() => toggleSelect(item.id)}
                aria-label={`Select ${item.name}`}
              />
            </label>
            <Link to={`/product/${item.slug}`} className="relative block overflow-hidden">
              <img src={item.image} alt={item.name} className="aspect-square w-full object-cover" />
              <span className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-danger shadow dark:bg-ink">
                <FaHeart />
              </span>
            </Link>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <Link to={`/product/${item.slug}`} className="line-clamp-2 font-semibold hover:text-copper">
                {item.name}
              </Link>
              <p className="text-lg font-bold text-copper">{formatPrice(item.price)}</p>
              <p className="text-xs text-steel">{item.stock > 0 ? 'In stock' : 'Out of stock'}</p>
              <div className="mt-auto flex gap-2 pt-2">
                <button
                  type="button"
                  className="btn-primary flex-1 !px-3 !py-2"
                  onClick={() => moveToCart(item)}
                  disabled={item.stock < 1}
                >
                  <FaShoppingCart /> Cart
                </button>
                <button
                  type="button"
                  className="btn-secondary !px-3 !py-2"
                  aria-label="Remove"
                  onClick={() => {
                    dispatch(removeFromWishlist(item.id))
                    setSelected((ids) => ids.filter((id) => id !== item.id))
                    toast.info('Removed from wishlist')
                  }}
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
