import { requireSupabase, isSupabaseConfigured } from './client'
import { coupons as seedCoupons } from '../../data/products'

export const couponDb = {
  async list() {
    if (!isSupabaseConfigured) return seedCoupons
    const sb = requireSupabase()
    const { data, error } = await sb.from('coupons').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return (data || []).map((c) => ({
      id: c.id,
      code: c.code,
      type: c.type,
      value: Number(c.value),
      minOrder: Number(c.min_order),
      label: c.label,
      isActive: c.is_active,
      usedCount: c.used_count,
    }))
  },

  async create(payload) {
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('coupons')
      .insert({
        code: String(payload.code).toUpperCase().trim(),
        type: payload.type,
        value: Number(payload.value),
        min_order: Number(payload.minOrder || 0),
        label: payload.label || null,
        is_active: payload.isActive !== false,
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async setActive(id, isActive) {
    const sb = requireSupabase()
    const { error } = await sb.from('coupons').update({ is_active: isActive }).eq('id', id)
    if (error) throw error
  },

  async remove(id) {
    const sb = requireSupabase()
    const { error } = await sb.from('coupons').delete().eq('id', id)
    if (error) throw error
  },
}
