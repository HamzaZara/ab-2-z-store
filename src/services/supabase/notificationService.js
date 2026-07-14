import { requireSupabase, isSupabaseConfigured } from './client'

export const notificationDb = {
  async list(userId) {
    if (!isSupabaseConfigured || !userId) return []
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async markRead(id) {
    const sb = requireSupabase()
    await sb.from('notifications').update({ read: true }).eq('id', id)
  },

  async markAllRead(userId) {
    const sb = requireSupabase()
    await sb.from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false)
  },

  async remove(id) {
    const sb = requireSupabase()
    await sb.from('notifications').delete().eq('id', id)
  },

  async broadcast({ title, message, type = 'system' }) {
    const sb = requireSupabase()
    const { data: profiles } = await sb.from('profiles').select('id')
    if (!profiles?.length) return
    await sb.from('notifications').insert(
      profiles.map((p) => ({
        user_id: p.id,
        title,
        message,
        type,
      })),
    )
  },
}
