import { requireSupabase, isSupabaseConfigured } from './client'
import { mapProfile } from './mappers'
import { logActivity } from './auditService'

const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin

export const authService = {
  isConfigured: () => isSupabaseConfigured,

  async getSession() {
    const sb = requireSupabase()
    const { data, error } = await sb.auth.getSession()
    if (error) throw error
    return data.session
  },

  async getProfile(userId) {
    const sb = requireSupabase()
    const { data, error } = await sb.from('profiles').select('*').eq('id', userId).maybeSingle()
    if (error) throw error
    return mapProfile(data)
  },

  async signUp({ email, password, name, remember = true }) {
    const sb = requireSupabase()
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, role: 'customer' },
        emailRedirectTo: `${siteUrl}/login`,
      },
    })
    if (error) throw error
    if (!remember) {
      // session still persisted by supabase; remember is UX flag for future
    }
    return data
  },

  async signIn({ email, password }) {
    const sb = requireSupabase()
    const { data, error } = await sb.auth.signInWithPassword({ email, password })
    if (error) throw error
    const profile = await this.getProfile(data.user.id)
    await logActivity({ action: 'login', entity: 'profiles', entityId: data.user.id })
    return { session: data.session, user: profile }
  },

  async signInWithGoogle() {
    const sb = requireSupabase()
    const { error } = await sb.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${siteUrl}/account`,
        queryParams: { access_type: 'offline', prompt: 'select_account' },
      },
    })
    if (error) throw error
  },

  async signOut() {
    const sb = requireSupabase()
    const { error } = await sb.auth.signOut()
    if (error) throw error
  },

  async resetPassword(email) {
    const sb = requireSupabase()
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/reset-password`,
    })
    if (error) throw error
  },

  async updatePassword(newPassword) {
    const sb = requireSupabase()
    const { error } = await sb.auth.updateUser({ password: newPassword })
    if (error) throw error
  },

  async updateProfile(userId, patch) {
    const sb = requireSupabase()
    const payload = {
      full_name: patch.name,
      phone: patch.phone,
      newsletter_opt_in: patch.newsletterOptIn,
      avatar_url: patch.avatarUrl,
      updated_at: new Date().toISOString(),
    }
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k])
    const { data, error } = await sb.from('profiles').update(payload).eq('id', userId).select().single()
    if (error) throw error
    return mapProfile(data)
  },

  async deleteAccount() {
    // Soft approach: sign out; hard delete requires service role Edge Function
    await this.signOut()
  },

  onAuthStateChange(callback) {
    if (!isSupabaseConfigured) return { data: { subscription: { unsubscribe() {} } } }
    const sb = requireSupabase()
    return sb.auth.onAuthStateChange(callback)
  },
}
