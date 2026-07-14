import { isSupabaseConfigured, requireSupabase } from './client'
import { STORAGE_KEYS } from '../../constants'
import { loadJSON, saveJSON } from '../../utils/storage'

export const wishlistDb = {
  getLocal() {
    return loadJSON(STORAGE_KEYS.wishlist, []) || []
  },

  saveLocal(items) {
    saveJSON(STORAGE_KEYS.wishlist, items)
  },

  async fetch(userId) {
    if (!isSupabaseConfigured || !userId) return this.getLocal()
    const sb = requireSupabase()
    let { data: list } = await sb.from('wishlists').select('id').eq('user_id', userId).maybeSingle()
    if (!list) {
      const { data } = await sb.from('wishlists').insert({ user_id: userId }).select().single()
      list = data
    }
    const { data, error } = await sb
      .from('wishlist_items')
      .select(
        `id, product_id, products ( id, name, slug, price, sale_price, stock, product_images ( url, sort_order ) )`,
      )
      .eq('wishlist_id', list.id)
    if (error) throw error
    return (data || []).map((row) => {
      const p = row.products
      const images = (p.product_images || []).sort((a, b) => a.sort_order - b.sort_order)
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.sale_price ?? p.price),
        image: images[0]?.url,
        stock: p.stock,
      }
    })
  },

  async sync(userId, items) {
    if (!isSupabaseConfigured || !userId) {
      this.saveLocal(items)
      return items
    }
    const sb = requireSupabase()
    let { data: list } = await sb.from('wishlists').select('id').eq('user_id', userId).maybeSingle()
    if (!list) {
      const { data } = await sb.from('wishlists').insert({ user_id: userId }).select().single()
      list = data
    }
    await sb.from('wishlist_items').delete().eq('wishlist_id', list.id)
    if (items.length) {
      await sb.from('wishlist_items').insert(
        items.map((i) => ({ wishlist_id: list.id, product_id: i.id })),
      )
    }
    this.saveLocal(items)
    return items
  },
}
