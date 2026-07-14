import { emailTemplates } from './templates'
import { isSupabaseConfigured, requireSupabase } from '../supabase/client'

/**
 * Email architecture: templates rendered client/edge-ready.
 * Production delivery via Supabase Edge Function / Resend / SMTP.
 */
export const emailService = {
  render(templateName, vars = {}) {
    const factory = emailTemplates[templateName]
    if (!factory) throw new Error(`Unknown email template: ${templateName}`)
    return factory(vars)
  },

  async send({ template, to, vars = {} }) {
    const rendered = this.render(template, vars)
    if (!isSupabaseConfigured) {
      console.info('[email:offline]', to, rendered.subject)
      return { queued: false, offline: true, ...rendered }
    }
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('email_logs')
      .insert({
        template,
        to_email: to,
        subject: rendered.subject,
        status: 'queued',
        meta: { vars, html: rendered.html },
      })
      .select()
      .single()
    if (error) throw error
    // Hook point: invoke Edge Function `send-email` with data.id
    return { queued: true, id: data.id, ...rendered }
  },

  async logList() {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data } = await sb.from('email_logs').select('*').order('created_at', { ascending: false }).limit(100)
    return data || []
  },
}
