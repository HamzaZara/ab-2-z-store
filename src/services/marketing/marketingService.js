import { isSupabaseConfigured, requireSupabase } from '../supabase/client'
import { emailService } from '../email/emailService'

const localKey = 'ab2z_newsletter_subscribers'

function localList() {
  try {
    return JSON.parse(localStorage.getItem(localKey) || '[]')
  } catch {
    return []
  }
}

export const marketingService = {
  async subscribe(email, source = 'homepage') {
    if (!email?.includes('@')) throw new Error('Valid email required')
    if (!isSupabaseConfigured) {
      const list = localList()
      if (!list.find((s) => s.email === email)) {
        list.push({ email, status: 'active', source, created_at: new Date().toISOString() })
        localStorage.setItem(localKey, JSON.stringify(list))
      }
      await emailService.send({ template: 'newsletter', to: email, vars: { email } })
      return { ok: true, offline: true }
    }
    const sb = requireSupabase()
    const { error } = await sb.from('newsletter_subscribers').upsert(
      { email, status: 'active', source },
      { onConflict: 'email' },
    )
    if (error) throw error
    await emailService.send({ template: 'newsletter', to: email, vars: { email } })
    return { ok: true }
  },

  async listSubscribers() {
    if (!isSupabaseConfigured) return localList()
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('newsletter_subscribers')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  exportCsv(rows = []) {
    const header = 'email,status,source,created_at\n'
    const body = rows
      .map((r) => `${r.email},${r.status || 'active'},${r.source || ''},${r.created_at || ''}`)
      .join('\n')
    const blob = new Blob([header + body], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `subscribers-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  },

  async listAnnouncements() {
    if (!isSupabaseConfigured) {
      return [
        {
          id: 'a1',
          title: 'Free shipping over €150',
          body: 'Ireland-wide standard delivery.',
          placement: 'homepage',
          is_active: true,
        },
      ]
    }
    const sb = requireSupabase()
    const { data } = await sb.from('announcements').select('*').eq('is_active', true)
    return data || []
  },

  async listPopups() {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data } = await sb.from('popups').select('*').eq('is_active', true)
    return data || []
  },

  async saveAbandonedCart({ userId, email, cartSnapshot }) {
    if (!isSupabaseConfigured) return { offline: true }
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('abandoned_carts')
      .insert({
        user_id: userId || null,
        email: email || null,
        cart_snapshot: cartSnapshot,
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async queueCampaign({ to, template = 'coupon', vars = {} }) {
    return emailService.send({ template, to, vars })
  },
}
