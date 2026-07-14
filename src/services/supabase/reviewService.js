import { isSupabaseConfigured, requireSupabase } from './client'
import { reviews as seedReviews } from '../../data/products'

export const reviewDb = {
  async listForProduct(productId) {
    if (!isSupabaseConfigured) return seedReviews.filter((r) => r.productId === productId)
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('reviews')
      .select('*, review_images(url), profiles(full_name)')
      .eq('product_id', productId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data || []).map((r) => ({
      id: r.id,
      productId: r.product_id,
      user: r.profiles?.full_name || 'Customer',
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      date: r.created_at,
      photos: (r.review_images || []).map((i) => i.url),
      likes: r.likes,
      adminReply: r.admin_reply,
      verifiedPurchase: r.verified_purchase,
    }))
  },

  async create({ productId, userId, rating, title, comment, photoUrls = [], verifiedPurchase = false }) {
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('reviews')
      .insert({
        product_id: productId,
        user_id: userId,
        rating,
        title,
        comment,
        verified_purchase: verifiedPurchase,
        status: 'pending',
      })
      .select()
      .single()
    if (error) throw error
    if (photoUrls.length) {
      await sb.from('review_images').insert(photoUrls.map((url) => ({ review_id: data.id, url })))
    }
    return data
  },

  async moderate(reviewId, status, adminReply) {
    const sb = requireSupabase()
    const patch = { status }
    if (adminReply != null) patch.admin_reply = adminReply
    const { data, error } = await sb.from('reviews').update(patch).eq('id', reviewId).select().single()
    if (error) throw error
    return data
  },

  async like(reviewId) {
    const sb = requireSupabase()
    const { data: row } = await sb.from('reviews').select('likes').eq('id', reviewId).single()
    const { error } = await sb
      .from('reviews')
      .update({ likes: (row?.likes || 0) + 1 })
      .eq('id', reviewId)
    if (error) throw error
  },

  async report(reviewId) {
    const sb = requireSupabase()
    const { error } = await sb.from('reviews').update({ reported: true }).eq('id', reviewId)
    if (error) throw error
  },

  async listAll({ status } = {}) {
    const sb = requireSupabase()
    let q = sb.from('reviews').select('*, profiles(full_name,email), products(name,sku)')
    if (status) q = q.eq('status', status)
    const { data, error } = await q.order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },
}
