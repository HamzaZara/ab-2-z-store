import { requireSupabase, isSupabaseConfigured } from './client'

export const customerDb = {
  async list() {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('customers')
      .select('*, profiles(role, full_name, email)')
      .order('created_at', { ascending: false })
      .limit(200)
    if (error) throw error
    return data || []
  },
}
