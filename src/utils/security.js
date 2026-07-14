/** Client-side security helpers — complements Supabase RLS & Edge rate limits */

const HTML_ESCAPE = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, (c) => HTML_ESCAPE[c])
}

export function sanitizeText(input, max = 2000) {
  return escapeHtml(String(input || '').trim()).slice(0, max)
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

/** Simple client throttle map — pair with Edge Function / Cloudflare rate limits in production */
const buckets = new Map()

export function rateLimit(key, { limit = 10, windowMs = 60_000 } = {}) {
  const now = Date.now()
  const entry = buckets.get(key) || { count: 0, reset: now + windowMs }
  if (now > entry.reset) {
    entry.count = 0
    entry.reset = now + windowMs
  }
  entry.count += 1
  buckets.set(key, entry)
  return {
    allowed: entry.count <= limit,
    remaining: Math.max(0, limit - entry.count),
    resetAt: entry.reset,
  }
}

/**
 * SPA CSRF strategy (document for Hostinger / Supabase):
 * - Prefer Supabase Auth JWTs in Authorization header (not cookies alone)
 * - SameSite cookies for any session cookies
 * - Mutating Edge Functions verify JWT + optional double-submit token
 */
export const CSRF_STRATEGY = {
  mode: 'bearer-jwt',
  notes: [
    'Storefront uses Supabase anon key + user JWT; no classic form CSRF cookies.',
    'Admin mutations require authenticated session with role checks (RLS + ProtectedRoute).',
    'Webhooks (Stripe/PayPal) verify signatures in Edge Functions — never trust client status alone.',
  ],
}

export function assertRole(user, roles = []) {
  if (!user) return false
  if (!roles.length) return true
  return roles.includes(user.role)
}
