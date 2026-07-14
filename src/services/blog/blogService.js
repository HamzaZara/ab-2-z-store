import { isSupabaseConfigured, requireSupabase } from '../supabase/client'

const seedPosts = [
  {
    id: 'b1',
    title: 'Choosing a commercial pizza oven',
    slug: 'choosing-commercial-pizza-oven',
    excerpt: 'Conveyor vs deck ovens for Irish kitchens.',
    content:
      'Throughput, footprint, and power supply decide the right pizza oven. Conveyor suits high volume; deck ovens give artisan control...',
    featured_image: '/images/banners/offer-1.jpg',
    status: 'published',
    published_at: '2026-06-01T10:00:00Z',
    tags: ['ovens', 'commercial'],
    seo_title: 'Commercial Pizza Oven Guide | AB-2-Z',
    seo_description: 'How to choose conveyor or deck pizza ovens for your restaurant.',
  },
  {
    id: 'b2',
    title: 'Deep freezer buying tips',
    slug: 'deep-freezer-buying-tips',
    excerpt: 'Capacity, energy class, and placement essentials.',
    content: 'Measure doorway clearance first. For cafés, display freezers boost impulse sales...',
    featured_image: '/images/banners/offer-2.jpg',
    status: 'published',
    published_at: '2026-06-12T10:00:00Z',
    tags: ['freezers'],
    seo_title: 'Deep Freezer Tips',
    seo_description: 'Buy the right deep freezer for home or commercial use.',
  },
]

export const blogService = {
  async list({ status = 'published', page = 1, pageSize = 9, query } = {}) {
    if (!isSupabaseConfigured) {
      let rows = seedPosts.filter((p) => status === 'all' || p.status === status)
      if (query) {
        const q = query.toLowerCase()
        rows = rows.filter(
          (p) => p.title.toLowerCase().includes(q) || p.excerpt?.toLowerCase().includes(q),
        )
      }
      const start = (page - 1) * pageSize
      return { data: rows.slice(start, start + pageSize), count: rows.length }
    }
    const sb = requireSupabase()
    let q = sb.from('blog_posts').select('*, blog_categories(name,slug)', { count: 'exact' })
    if (status !== 'all') q = q.eq('status', status)
    if (query) q = q.or(`title.ilike.%${query}%,excerpt.ilike.%${query}%`)
    const from = (page - 1) * pageSize
    const { data, error, count } = await q
      .order('published_at', { ascending: false, nullsFirst: false })
      .range(from, from + pageSize - 1)
    if (error) throw error
    return { data: data?.length ? data : seedPosts, count: count || seedPosts.length }
  },

  async getBySlug(slug) {
    if (!isSupabaseConfigured) return seedPosts.find((p) => p.slug === slug) || null
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('blog_posts')
      .select('*, blog_categories(name,slug)')
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw error
    return data || seedPosts.find((p) => p.slug === slug) || null
  },

  async related(slug, limit = 3) {
    const { data } = await this.list({ pageSize: 20 })
    return data.filter((p) => p.slug !== slug).slice(0, limit)
  },

  async save(post) {
    const sb = requireSupabase()
    const { data, error } = await sb.from('blog_posts').upsert(post).select().single()
    if (error) throw error
    return data
  },

  async remove(id) {
    const sb = requireSupabase()
    const { error } = await sb.from('blog_posts').delete().eq('id', id)
    if (error) throw error
  },

  async categories() {
    if (!isSupabaseConfigured) {
      return [
        { name: 'Kitchen Tips', slug: 'kitchen-tips' },
        { name: 'Commercial Guides', slug: 'commercial-guides' },
      ]
    }
    const sb = requireSupabase()
    const { data } = await sb.from('blog_categories').select('*')
    return data || []
  },
}
