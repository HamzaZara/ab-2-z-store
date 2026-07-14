const required = ['VITE_SITE_URL']
const optionalBackend = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']

export function getEnv() {
  return {
    mode: import.meta.env.MODE,
    isDev: import.meta.env.DEV,
    isProd: import.meta.env.PROD,
    siteUrl: import.meta.env.VITE_SITE_URL || 'https://ab-2-z.store',
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
    stripeKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '',
    paypalClientId: import.meta.env.VITE_PAYPAL_CLIENT_ID || '',
    contactEmail: import.meta.env.VITE_CONTACT_EMAIL || 'kabhishek144@yahoo.com',
    contactPhone: import.meta.env.VITE_CONTACT_PHONE || '+353871804119',
  }
}

export function validateEnv() {
  const env = getEnv()
  const missing = []
  const warnings = []

  for (const key of required) {
    if (!import.meta.env[key]) missing.push(key)
  }
  for (const key of optionalBackend) {
    const val = import.meta.env[key]
    if (!val || String(val).includes('your_supabase') || String(val).includes('YOUR_PROJECT')) {
      warnings.push(key)
    }
  }
  if (!env.stripeKey) warnings.push('VITE_STRIPE_PUBLISHABLE_KEY (Stripe inactive)')
  if (!env.paypalClientId) warnings.push('VITE_PAYPAL_CLIENT_ID (PayPal inactive)')

  return {
    ok: missing.length === 0,
    missing,
    warnings,
    env,
    supabaseReady: warnings.filter((w) => w.includes('SUPABASE')).length === 0,
  }
}

export function healthSnapshot() {
  const v = validateEnv()
  return {
    status: v.ok ? 'ok' : 'degraded',
    time: new Date().toISOString(),
    mode: v.env.mode,
    supabase: v.supabaseReady,
    stripe: Boolean(v.env.stripeKey),
    paypal: Boolean(v.env.paypalClientId),
    missing: v.missing,
    warnings: v.warnings,
  }
}
