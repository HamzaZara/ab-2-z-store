import { healthSnapshot } from '../../config/env'
import { isSupabaseConfigured, requireSupabase } from '../supabase/client'

export const monitoringService = {
  health() {
    return healthSnapshot()
  },

  async logError({ message, stack, path, meta }) {
    console.error('[monitoring]', message)
    if (!isSupabaseConfigured) return { offline: true }
    const sb = requireSupabase()
    await sb.from('error_logs').insert({ message, stack, path, meta: meta || {} })
    return { ok: true }
  },

  async activity({ page = 1, pageSize = 50 } = {}) {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const from = (page - 1) * pageSize
    const { data } = await sb
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1)
    return data || []
  },

  async errors({ limit = 50 } = {}) {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data } = await sb
      .from('error_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)
    return data || []
  },

  diagnostics() {
    const health = healthSnapshot()
    return {
      ...health,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'ssr',
      online: typeof navigator !== 'undefined' ? navigator.onLine : true,
      viewport:
        typeof window !== 'undefined'
          ? { w: window.innerWidth, h: window.innerHeight }
          : null,
    }
  },
}
