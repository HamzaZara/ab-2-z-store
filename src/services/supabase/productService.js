import { isSupabaseConfigured, requireSupabase } from './client'
import { mapProduct, mapCategory } from './mappers'
import { products as seedProducts, getProductBySlug as seedBySlug } from '../../data/products'
import { categories as seedCategories, getCategoryBySlug as seedCat } from '../../data/categories'
import { logActivity, logAudit } from './auditService'

const PRODUCT_SELECT = `
  *,
  brands ( id, name, slug, logo_url ),
  categories ( id, name, slug ),
  subcategories ( id, name, slug ),
  product_images ( id, url, alt, sort_order, is_primary ),
  inventory ( stock, low_stock_threshold )
`

export const productDb = {
  async list({ page = 1, pageSize = 24, filters = {} } = {}) {
    if (!isSupabaseConfigured) {
      let list = [...seedProducts]
      if (filters.query) {
        const q = filters.query.toLowerCase()
        list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      }
      if (filters.category) list = list.filter((p) => p.category === filters.category)
      const start = (page - 1) * pageSize
      return { data: list.slice(start, start + pageSize), count: list.length, source: 'seed' }
    }

    const sb = requireSupabase()
    let query = sb.from('products').select(PRODUCT_SELECT, { count: 'exact' }).eq('is_active', true)

    if (filters.query) {
      const q = filters.query.replace(/[%_]/g, '')
      query = query.or(
        `name.ilike.%${q}%,sku.ilike.%${q}%,barcode.ilike.%${q}%,description.ilike.%${q}%`,
      )
    }
    if (filters.categoryId) query = query.eq('category_id', filters.categoryId)
    if (filters.subcategoryId) query = query.eq('subcategory_id', filters.subcategoryId)
    if (filters.brandId) query = query.eq('brand_id', filters.brandId)
    if (filters.type) query = query.eq('type', filters.type)
    if (filters.minPrice != null) query = query.gte('price', filters.minPrice)
    if (filters.maxPrice != null) query = query.lte('price', filters.maxPrice)
    if (filters.inStock) query = query.gt('stock', 0)

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    const { data, error, count } = await query.range(from, to).order('created_at', { ascending: false })
    if (error) throw error
    return { data: (data || []).map(mapProduct), count: count || 0, source: 'supabase' }
  },

  async getAllActive() {
    if (!isSupabaseConfigured) return seedProducts
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    if (error) throw error
    const mapped = (data || []).map(mapProduct)
    return mapped.length ? mapped : seedProducts
  },

  async getBySlug(slug) {
    if (!isSupabaseConfigured) return seedBySlug(slug)
    const sb = requireSupabase()
    const { data, error } = await sb.from('products').select(PRODUCT_SELECT).eq('slug', slug).maybeSingle()
    if (error) throw error
    if (!data) return seedBySlug(slug)
    // increment views (best effort)
    sb.from('products')
      .update({ views: (data.views || 0) + 1 })
      .eq('id', data.id)
      .then(() => {})
    return mapProduct(data)
  },

  async searchSuggestions(query, limit = 8) {
    if (!query?.trim()) return []
    if (!isSupabaseConfigured) {
      const q = query.toLowerCase()
      return seedProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q),
        )
        .slice(0, limit)
    }
    const sb = requireSupabase()
    const q = query.replace(/[%_]/g, '')
    const { data, error } = await sb
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true)
      .or(`name.ilike.%${q}%,sku.ilike.%${q}%,barcode.ilike.%${q}%`)
      .limit(limit)
    if (error) throw error
    return (data || []).map(mapProduct)
  },

  async listCategories() {
    if (!isSupabaseConfigured) return seedCategories
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('categories')
      .select('*, subcategories(*)')
      .eq('is_active', true)
      .order('sort_order')
    if (error) throw error
    const mapped = (data || []).map(mapCategory)
    return mapped.length ? mapped : seedCategories
  },

  async getCategoryBySlug(slug) {
    if (!isSupabaseConfigured) return seedCat(slug)
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('categories')
      .select('*, subcategories(*)')
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw error
    return data ? mapCategory(data) : seedCat(slug)
  },

  async create(payload, imageUrls = []) {
    const sb = requireSupabase()
    const { data, error } = await sb.from('products').insert(payload).select().single()
    if (error) throw error
    if (imageUrls.length) {
      await sb.from('product_images').insert(
        imageUrls.map((url, i) => ({
          product_id: data.id,
          url,
          sort_order: i,
          is_primary: i === 0,
        })),
      )
    }
    await sb.from('inventory').upsert({
      product_id: data.id,
      stock: payload.stock || 0,
      low_stock_threshold: payload.low_stock_threshold || 5,
    })
    await logActivity({ action: 'product.create', entity: 'products', entityId: data.id })
    await logAudit({ action: 'create', tableName: 'products', recordId: data.id, afterData: data })
    return data
  },

  async update(id, payload) {
    const sb = requireSupabase()
    const { data: before } = await sb.from('products').select('*').eq('id', id).maybeSingle()
    const { data, error } = await sb.from('products').update(payload).eq('id', id).select().single()
    if (error) throw error
    if (payload.stock != null) {
      await sb.from('inventory').upsert({ product_id: id, stock: payload.stock })
    }
    await logAudit({
      action: 'update',
      tableName: 'products',
      recordId: id,
      beforeData: before,
      afterData: data,
    })
    return data
  },

  async remove(id) {
    const sb = requireSupabase()
    const { error } = await sb.from('products').delete().eq('id', id)
    if (error) throw error
    await logActivity({ action: 'product.delete', entity: 'products', entityId: id })
  },

  async bulkDelete(ids) {
    const sb = requireSupabase()
    const { error } = await sb.from('products').delete().in('id', ids)
    if (error) throw error
  },

  async duplicate(id) {
    const sb = requireSupabase()
    const { data: original, error } = await sb
      .from('products')
      .select('*, product_images(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    const copy = { ...original }
    delete copy.id
    delete copy.created_at
    delete copy.updated_at
    delete copy.product_images
    copy.name = `${original.name} (Copy)`
    copy.slug = `${original.slug}-copy-${Date.now()}`
    copy.sku = `${original.sku}-C${Date.now().toString().slice(-4)}`
    const created = await this.create(copy, (original.product_images || []).map((i) => i.url))
    return created
  },

  async adjustStock(productId, changeAmount, reason = 'adjust') {
    const sb = requireSupabase()
    // Checkout decrements: use security-definer RPC (customer cannot update products via RLS)
    if (changeAmount < 0) {
      const { data, error } = await sb.rpc('decrement_product_stock', {
        p_product_id: productId,
        p_qty: Math.abs(changeAmount),
        p_reason: reason,
      })
      if (error) throw error
      return data
    }
    const { data: product, error } = await sb.from('products').select('stock').eq('id', productId).single()
    if (error) throw error
    const previous = product.stock
    const next = Math.max(0, previous + changeAmount)
    await sb.from('products').update({ stock: next }).eq('id', productId)
    await sb.from('inventory').upsert({ product_id: productId, stock: next })
    const {
      data: { user },
    } = await sb.auth.getUser()
    await sb.from('stock_history').insert({
      product_id: productId,
      change_amount: changeAmount,
      reason,
      previous_stock: previous,
      new_stock: next,
      created_by: user?.id,
    })
    return next
  },
}
