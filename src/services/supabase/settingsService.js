import { requireSupabase, isSupabaseConfigured } from './client'
import { SITE } from '../../constants'
import { coupons as seedCoupons } from '../../data/products'

export const settingsDb = {
  async get(key = 'site') {
    if (!isSupabaseConfigured) return { ...SITE }
    const sb = requireSupabase()
    const { data, error } = await sb.from('settings').select('value').eq('key', key).maybeSingle()
    if (error) throw error
    return data?.value || { ...SITE }
  },

  async set(key, value) {
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('settings')
      .upsert({ key, value, updated_at: new Date().toISOString() })
      .select()
      .single()
    if (error) throw error
    return data.value
  },

  async validateCoupon(code, subtotal) {
    if (!isSupabaseConfigured) {
      const coupon = seedCoupons.find((c) => c.code.toUpperCase() === code.toUpperCase())
      if (!coupon) return { ok: false, message: 'Invalid coupon code' }
      if (subtotal < coupon.minOrder) {
        return { ok: false, message: `Minimum order €${coupon.minOrder} required` }
      }
      return { ok: true, coupon }
    }
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .maybeSingle()
    if (error) throw error
    if (!data) return { ok: false, message: 'Invalid coupon code' }
    if (Number(data.min_order) > subtotal) {
      return { ok: false, message: `Minimum order €${data.min_order} required` }
    }
    return {
      ok: true,
      coupon: {
        code: data.code,
        type: data.type,
        value: Number(data.value),
        minOrder: Number(data.min_order),
        label: data.label,
      },
    }
  },
}
