import { isSupabaseConfigured, requireSupabase } from './client'

export const addressDb = {
  async list(userId) {
    if (!isSupabaseConfigured || !userId) return []
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async create(userId, address) {
    const sb = requireSupabase()
    if (address.is_default) {
      await sb.from('addresses').update({ is_default: false }).eq('user_id', userId)
    }
    const { data, error } = await sb
      .from('addresses')
      .insert({
        user_id: userId,
        label: address.label || 'Home',
        full_name: address.full_name || '',
        phone: address.phone || '',
        line1: address.line1,
        line2: address.line2 || '',
        city: address.city,
        county: address.county || '',
        eircode: address.eircode || address.zip || '',
        country: address.country || 'Ireland',
        is_default: Boolean(address.is_default),
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async remove(id) {
    const sb = requireSupabase()
    const { error } = await sb.from('addresses').delete().eq('id', id)
    if (error) throw error
  },

  async setDefault(userId, id) {
    const sb = requireSupabase()
    await sb.from('addresses').update({ is_default: false }).eq('user_id', userId)
    const { error } = await sb.from('addresses').update({ is_default: true }).eq('id', id)
    if (error) throw error
  },
}
