import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { cartDb, wishlistDb, isSupabaseConfigured } from '../../services/supabase'
import { clearCart, addToCart } from '../../redux/slices/cartSlice'
import { clearWishlist, toggleWishlist } from '../../redux/slices/wishlistSlice'

/**
 * Keeps authenticated user cart/wishlist in sync with Supabase
 * while preserving localStorage guest carts.
 */
export default function CartSync() {
  const user = useSelector((s) => s.auth.user)
  const items = useSelector((s) => s.cart.items)
  const wishlist = useSelector((s) => s.wishlist.items)
  const dispatch = useDispatch()
  const hydrated = useRef(false)

  useEffect(() => {
    if (!isSupabaseConfigured || !user?.id) {
      hydrated.current = false
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const remote = await cartDb.fetchItems(user.id)
        // Prefer server cart after login (AuthProvider merges guest before setUser)
        if (!cancelled && remote.length) {
          dispatch(clearCart())
          for (const item of remote) {
            dispatch(
              addToCart({
                product: {
                  id: item.id,
                  name: item.name,
                  slug: item.slug,
                  price: item.price,
                  images: [item.image],
                  stock: item.stock,
                  sku: item.sku,
                },
                quantity: item.quantity,
              }),
            )
          }
        }
        const wish = await wishlistDb.fetch(user.id)
        if (!cancelled && wish.length && !wishlist.length) {
          dispatch(clearWishlist())
          for (const w of wish) {
            dispatch(
              toggleWishlist({
                id: w.id,
                name: w.name,
                slug: w.slug,
                price: w.price,
                images: [w.image],
                stock: w.stock,
              }),
            )
          }
        }
        hydrated.current = true
      } catch {
        hydrated.current = true
      }
    })()
    return () => {
      cancelled = true
    }
    // intentionally only on user change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  useEffect(() => {
    if (!isSupabaseConfigured || !user?.id || !hydrated.current) return
    const t = setTimeout(() => {
      cartDb.setItems(user.id, items).catch(() => {})
    }, 400)
    return () => clearTimeout(t)
  }, [items, user?.id])

  useEffect(() => {
    if (!isSupabaseConfigured || !user?.id || !hydrated.current) return
    const t = setTimeout(() => {
      wishlistDb.sync(user.id, wishlist).catch(() => {})
    }, 400)
    return () => clearTimeout(t)
  }, [wishlist, user?.id])

  return null
}
