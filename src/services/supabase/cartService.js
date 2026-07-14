import { isSupabaseConfigured, requireSupabase } from './client'
import { mapProduct } from './mappers'
import { STORAGE_KEYS } from '../../constants'
import { loadJSON, saveJSON } from '../../utils/storage'

const PRODUCT_SELECT = `
  id, name, slug, sku, price, sale_price, stock,
  product_images ( url, sort_order )
`

function mapCartItem(row) {
  const p = mapProduct({
    ...row.products,
    product_images: row.products?.product_images || [],
  })
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    image: p.images[0],
    stock: p.stock,
    sku: p.sku,
    quantity: row.quantity,
    cartItemId: row.id,
  }
}

export const cartDb = {
  getLocal() {
    return loadJSON(STORAGE_KEYS.cart, { items: [], coupon: null }) || { items: [], coupon: null }
  },

  saveLocal(cart) {
    saveJSON(STORAGE_KEYS.cart, cart)
  },

  async getOrCreateCart(userId) {
    const sb = requireSupabase()
    let { data: cart } = await sb.from('carts').select('*').eq('user_id', userId).maybeSingle()
    if (!cart) {
      const { data, error } = await sb.from('carts').insert({ user_id: userId }).select().single()
      if (error) throw error
      cart = data
    }
    return cart
  },

  async fetchItems(userId) {
    if (!isSupabaseConfigured || !userId) {
      return this.getLocal().items || []
    }
    const sb = requireSupabase()
    const cart = await this.getOrCreateCart(userId)
    const { data, error } = await sb
      .from('cart_items')
      .select(`id, quantity, products (${PRODUCT_SELECT})`)
      .eq('cart_id', cart.id)
    if (error) throw error
    return (data || []).map(mapCartItem)
  },

  async setItems(userId, items) {
    if (!isSupabaseConfigured || !userId) {
      const local = this.getLocal()
      this.saveLocal({ ...local, items })
      return items
    }
    const sb = requireSupabase()
    const cart = await this.getOrCreateCart(userId)
    await sb.from('cart_items').delete().eq('cart_id', cart.id)
    if (items.length) {
      const { error } = await sb.from('cart_items').insert(
        items.map((i) => ({
          cart_id: cart.id,
          product_id: i.id,
          quantity: i.quantity,
        })),
      )
      if (error) throw error
    }
    return items
  },

  async mergeGuestCart(userId) {
    const guest = this.getLocal().items || []
    if (!guest.length || !isSupabaseConfigured) return this.fetchItems(userId)
    const existing = await this.fetchItems(userId)
    const map = new Map(existing.map((i) => [i.id, { ...i }]))
    for (const g of guest) {
      const cur = map.get(g.id)
      if (cur) cur.quantity = Math.min((cur.quantity || 0) + g.quantity, g.stock || 99)
      else map.set(g.id, { ...g })
    }
    const merged = [...map.values()]
    await this.setItems(userId, merged)
    this.saveLocal({ items: [], coupon: null })
    return merged
  },

  async applyCoupon(userId, code) {
    if (!isSupabaseConfigured || !userId) {
      const local = this.getLocal()
      this.saveLocal({ ...local, coupon: code })
      return
    }
    const sb = requireSupabase()
    const cart = await this.getOrCreateCart(userId)
    await sb.from('carts').update({ coupon_code: code }).eq('id', cart.id)
  },
}
