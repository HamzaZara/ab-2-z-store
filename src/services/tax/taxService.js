import { SITE } from '../../constants'
import { isSupabaseConfigured, requireSupabase } from '../supabase/client'

export const taxService = {
  async getRate({ country = 'IE', region } = {}) {
    if (!isSupabaseConfigured) {
      return { name: 'Default VAT', rate: SITE.taxRate, country: 'IE' }
    }
    const sb = requireSupabase()
    let q = sb.from('tax_rates').select('*').eq('is_active', true).eq('country', country)
    if (region) q = q.eq('region', region)
    const { data } = await q.limit(1).maybeSingle()
    if (data) return { name: data.name, rate: Number(data.rate), country: data.country, region: data.region }
    return { name: 'Default VAT', rate: SITE.taxRate, country }
  },

  /**
   * @param {{ items: Array<{ price:number, quantity:number, taxExempt?:boolean }>, country?:string, region?:string }} input
   */
  async calculate({ items = [], country = 'IE', region } = {}) {
    const { rate, name } = await this.getRate({ country, region })
    const taxable = items
      .filter((i) => !i.taxExempt)
      .reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0)
    const exempt = items
      .filter((i) => i.taxExempt)
      .reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0)
    const tax = taxable * rate
    return {
      rate,
      name,
      taxableSubtotal: taxable,
      exemptSubtotal: exempt,
      tax,
    }
  },

  async listRates() {
    if (!isSupabaseConfigured) return [{ name: 'Ireland VAT', country: 'IE', rate: SITE.taxRate }]
    const sb = requireSupabase()
    const { data } = await sb.from('tax_rates').select('*').order('country')
    return data || []
  },

  async upsertRate(row) {
    const sb = requireSupabase()
    const { data, error } = await sb.from('tax_rates').upsert(row).select().single()
    if (error) throw error
    return data
  },
}
