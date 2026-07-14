import { SITE } from '../../constants'
import { isSupabaseConfigured, requireSupabase } from '../supabase/client'

const DEFAULT_METHODS = [
  {
    code: 'standard',
    name: 'Standard Delivery',
    type: 'flat',
    base_rate: SITE.flatShipping,
    free_over: SITE.freeShippingThreshold,
    est_days_min: 3,
    est_days_max: 7,
  },
  {
    code: 'express',
    name: 'Express Delivery',
    type: 'express',
    base_rate: SITE.expressShipping,
    free_over: null,
    est_days_min: 1,
    est_days_max: 3,
  },
  {
    code: 'pickup',
    name: 'Local Pickup',
    type: 'pickup',
    base_rate: 0,
    free_over: null,
    est_days_min: 0,
    est_days_max: 1,
  },
]

function addDays(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

export const shippingService = {
  async getMethods(country = 'IE') {
    if (!isSupabaseConfigured) return DEFAULT_METHODS
    const sb = requireSupabase()
    const { data: zones } = await sb
      .from('shipping_zones')
      .select('id, countries')
      .eq('is_active', true)
    const zone = (zones || []).find((z) => (z.countries || []).includes(country)) || zones?.[0]
    if (!zone) return DEFAULT_METHODS
    const { data, error } = await sb
      .from('shipping_methods')
      .select('*')
      .eq('is_active', true)
      .or(`zone_id.eq.${zone.id},zone_id.is.null`)
    if (error || !data?.length) return DEFAULT_METHODS
    return data
  },

  /**
   * Calculate shipping options for a cart
   * @param {{ subtotal:number, weight?:number, country?:string, methodCode?:string }} input
   */
  async calculate({ subtotal, weight = 0, country = 'IE', methodCode }) {
    const methods = await this.getMethods(country)
    const quotes = methods.map((m) => {
      let rate = Number(m.base_rate || 0)
      if (m.type === 'free' || (m.free_over != null && subtotal >= Number(m.free_over))) rate = 0
      if (m.type === 'pickup') rate = 0
      if (m.type === 'weight' && weight > 0) {
        rate = Number(m.base_rate || 0) * Math.ceil(weight)
      }
      if (m.type === 'price') {
        rate = Math.max(Number(m.base_rate || 0), subtotal * 0.02)
      }
      if (m.min_order && subtotal < Number(m.min_order)) {
        return null
      }
      if (m.max_weight && weight > Number(m.max_weight)) {
        return null
      }
      return {
        code: m.code,
        name: m.name,
        type: m.type,
        rate,
        estimatedDelivery: {
          from: addDays(m.est_days_min ?? 3),
          to: addDays(m.est_days_max ?? 7),
        },
        trackingPlaceholder: 'Tracking available after shipment',
      }
    }).filter(Boolean)

    if (methodCode) {
      return quotes.find((q) => q.code === methodCode) || quotes[0]
    }
    return quotes
  },

  async saveMethods(methods) {
    const sb = requireSupabase()
    for (const m of methods) {
      await sb.from('shipping_methods').upsert(m, { onConflict: 'code' })
    }
  },
}
