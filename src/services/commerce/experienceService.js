import { products as catalog } from '../../data/products'
import { isSupabaseConfigured, requireSupabase } from '../supabase/client'

/** Customer experience helpers — recommendations, loyalty & referral architecture */

export const experienceService = {
  recentlyViewedLocal(limit = 8) {
    try {
      const ids = JSON.parse(localStorage.getItem('ab2z_recent') || '[]')
      return ids
        .map((id) => catalog.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, limit)
    } catch {
      return []
    }
  },

  recommendedFor(product, limit = 4) {
    if (!product) return catalog.filter((p) => p.bestSeller).slice(0, limit)
    return catalog
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.categorySlug === product.categorySlug || p.brand === product.brand),
      )
      .slice(0, limit)
  },

  frequentlyBoughtTogether(product, limit = 3) {
    if (!product) return []
    return catalog
      .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
      .slice(0, limit)
  },

  personalizedOffers(user) {
    const base = [
      { code: 'WELCOME10', label: '10% off your next order' },
      { code: 'FREESHIP', label: 'Free standard shipping' },
    ]
    if (user?.role === 'admin') return base
    return base
  },

  async getLoyalty(userId) {
    if (!userId || !isSupabaseConfigured) {
      return { points: 0, tier: 'bronze', architecture: true }
    }
    const sb = requireSupabase()
    const { data } = await sb.from('loyalty_accounts').select('*').eq('user_id', userId).maybeSingle()
    return data || { points: 0, tier: 'bronze', user_id: userId }
  },

  async earnPoints(userId, points, reason = 'order') {
    if (!userId || !isSupabaseConfigured) return { offline: true }
    const sb = requireSupabase()
    const current = await this.getLoyalty(userId)
    const next = (current.points || 0) + points
    const { data, error } = await sb
      .from('loyalty_accounts')
      .upsert({ user_id: userId, points: next, tier: current.tier || 'bronze' }, { onConflict: 'user_id' })
      .select()
      .single()
    if (error) throw error
    return { ...data, reason }
  },

  async getOrCreateReferral(userId) {
    if (!userId || !isSupabaseConfigured) {
      return { code: `REF-${String(userId || 'GUEST').slice(0, 6).toUpperCase()}`, architecture: true }
    }
    const sb = requireSupabase()
    const { data: existing } = await sb
      .from('referrals')
      .select('*')
      .eq('referrer_id', userId)
      .limit(1)
      .maybeSingle()
    if (existing) return existing
    const code = `ABZ${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    const { data, error } = await sb
      .from('referrals')
      .insert({ referrer_id: userId, code, status: 'active' })
      .select()
      .single()
    if (error) throw error
    return data
  },
}
