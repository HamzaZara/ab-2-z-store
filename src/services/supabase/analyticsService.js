import { requireSupabase, isSupabaseConfigured } from './client'
import { products as seedProducts } from '../../data/products'
import { categories as seedCategories } from '../../data/categories'

export const analyticsDb = {
  async dashboard({ from, to } = {}) {
    if (!isSupabaseConfigured) {
      const revenue = seedProducts.reduce((s, p) => s + p.price * 2, 0)
      return {
        revenue,
        orders: 0,
        customers: 0,
        products: seedProducts.length,
        categories: seedCategories.length,
        lowStock: seedProducts.filter((p) => p.stock > 0 && p.stock <= 10).length,
        outOfStock: seedProducts.filter((p) => p.stock <= 0).length,
        topProducts: seedProducts.filter((p) => p.bestSeller).slice(0, 6),
        topCategory: seedCategories[0]?.name || '—',
        conversionLabel: 'Configure Supabase',
        recentOrders: [],
        recentActivity: [],
        source: 'seed',
        range: { from, to },
      }
    }
    const sb = requireSupabase()
    let ordersQ = sb
      .from('orders')
      .select('grand_total, status, created_at, order_number, payment_status')
      .order('created_at', { ascending: false })
    if (from) ordersQ = ordersQ.gte('created_at', `${from}T00:00:00`)
    if (to) ordersQ = ordersQ.lte('created_at', `${to}T23:59:59`)

    const [
      { count: productCount },
      { count: orderCount },
      { count: customerCount },
      { data: orders },
      { data: low },
      { data: activity },
    ] = await Promise.all([
      sb.from('products').select('*', { count: 'exact', head: true }),
      sb.from('orders').select('*', { count: 'exact', head: true }),
      sb.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
      ordersQ.limit(200),
      sb.from('products').select('id,name,sku,stock').gt('stock', 0).lte('stock', 10).limit(10),
      sb.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(12),
    ])

    const revenue = (orders || [])
      .filter((o) => o.status !== 'cancelled')
      .reduce((s, o) => s + Number(o.grand_total || 0), 0)
    const paid = (orders || []).filter((o) => o.payment_status === 'paid').length
    const conversionLabel =
      (orders || []).length > 0 ? `${Math.round((paid / (orders || []).length) * 100)}% paid` : '—'

    const { data: top } = await sb
      .from('products')
      .select('id,name,price,views,best_seller,category_slug')
      .order('views', { ascending: false })
      .limit(6)

    const catCounts = {}
    for (const p of top || []) {
      if (p.category_slug) catCounts[p.category_slug] = (catCounts[p.category_slug] || 0) + 1
    }
    const topCategorySlug = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0]
    const topCategory =
      seedCategories.find((c) => c.slug === topCategorySlug)?.name || topCategorySlug || '—'

    return {
      revenue,
      orders: orderCount || 0,
      customers: customerCount || 0,
      products: productCount || 0,
      categories: seedCategories.length,
      lowStock: low?.length || 0,
      outOfStock: 0,
      topProducts: top || [],
      topCategory,
      conversionLabel,
      recentOrders: (orders || []).slice(0, 8),
      recentActivity: activity || [],
      lowStockItems: low || [],
      source: 'supabase',
      range: { from, to },
      salesTrend: (orders || []).slice(0, 14).map((o) => ({
        date: o.created_at,
        total: o.grand_total,
      })),
    }
  },
}
