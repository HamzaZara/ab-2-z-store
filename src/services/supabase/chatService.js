import { isSupabaseConfigured, requireSupabase } from './client'

const CID_KEY = 'ab2z_chat_conversation'

export function getGuestConversationId() {
  let id = localStorage.getItem(CID_KEY)
  if (!id) {
    id = `guest-${crypto.randomUUID()}`
    localStorage.setItem(CID_KEY, id)
  }
  return id
}

export const chatDb = {
  conversationIdForUser(userId) {
    return userId ? `user-${userId}` : getGuestConversationId()
  },

  async listMessages(conversationId, { limit = 100 } = {}) {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(limit)
    if (error) throw error
    return data || []
  },

  async send({ conversationId, senderId, body, isAdmin = false }) {
    if (!isSupabaseConfigured) {
      return {
        id: crypto.randomUUID(),
        conversation_id: conversationId,
        sender_id: senderId,
        body,
        is_admin: isAdmin,
        created_at: new Date().toISOString(),
        offline: true,
      }
    }
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('chat_messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId || null,
        body,
        is_admin: isAdmin,
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async listConversations() {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('chat_messages')
      .select('conversation_id, body, created_at, is_admin')
      .order('created_at', { ascending: false })
      .limit(300)
    if (error) throw error
    const map = new Map()
    for (const row of data || []) {
      if (!map.has(row.conversation_id)) {
        map.set(row.conversation_id, {
          id: row.conversation_id,
          lastMessage: row.body,
          updatedAt: row.created_at,
          fromAdmin: row.is_admin,
        })
      }
    }
    return [...map.values()]
  },

  subscribe(conversationId, onMessage) {
    if (!isSupabaseConfigured) return () => {}
    const sb = requireSupabase()
    const channel = sb
      .channel(`chat:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => onMessage(payload.new),
      )
      .subscribe()
    return () => {
      sb.removeChannel(channel)
    }
  },
}
