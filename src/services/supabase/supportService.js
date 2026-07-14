import { requireSupabase, isSupabaseConfigured } from './client'

function ticketNumber() {
  return `T-${Date.now().toString().slice(-6)}`
}

export const supportDb = {
  async listForUser(userId) {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('support_tickets')
      .select('*, ticket_messages(*)')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async listAll() {
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('support_tickets')
      .select('*, profiles(full_name,email), ticket_messages(*)')
      .order('updated_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async create({ userId, subject, body, priority = 'normal' }) {
    const sb = requireSupabase()
    const { data: ticket, error } = await sb
      .from('support_tickets')
      .insert({
        ticket_number: ticketNumber(),
        user_id: userId,
        subject,
        priority,
        status: 'open',
      })
      .select()
      .single()
    if (error) throw error
    if (body) {
      await sb.from('ticket_messages').insert({
        ticket_id: ticket.id,
        sender_id: userId,
        body,
        is_admin: false,
      })
    }
    return ticket
  },

  async reply({ ticketId, senderId, body, isAdmin = false, attachmentUrl }) {
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('ticket_messages')
      .insert({
        ticket_id: ticketId,
        sender_id: senderId,
        body,
        is_admin: isAdmin,
        attachment_url: attachmentUrl || null,
      })
      .select()
      .single()
    if (error) throw error
    await sb
      .from('support_tickets')
      .update({ status: isAdmin ? 'pending' : 'open', updated_at: new Date().toISOString() })
      .eq('id', ticketId)
    return data
  },

  async updateStatus(ticketId, status) {
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('support_tickets')
      .update({ status })
      .eq('id', ticketId)
      .select()
      .single()
    if (error) throw error
    return data
  },
}
