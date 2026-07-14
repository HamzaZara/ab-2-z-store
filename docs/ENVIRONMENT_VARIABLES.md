# Environment variables

| Variable | Required | Where | Purpose |
|----------|----------|--------|---------|
| `VITE_SITE_URL` | Recommended | Build | Canonical site URL |
| `VITE_SUPABASE_URL` | Production | Build | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Production | Build | Public anon key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | Seed/scripts only | Server/local | Admin seed — **never ship to browser** |
| `VITE_CONTACT_EMAIL` | Optional | Build | Contact displays |
| `VITE_CONTACT_PHONE` | Optional | Build | Contact displays |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Optional | Build | Enables Stripe adapter |
| `VITE_PAYPAL_CLIENT_ID` | Optional | Build | Enables PayPal adapter |

## Environments

| Mode | File | Notes |
|------|------|--------|
| Development | `.env` / `.env.local` | Local Vite |
| Staging | `.env.staging` → build with `--mode staging` | Mirror prod keys on staging project |
| Production | `.env.production` | Hostinger build |

## Validation

`src/config/env.js` → `validateEnv()` / `healthSnapshot()`.

Public page: `/health`

## Secrets (Edge Functions only)

- Stripe secret key + webhook signing secret
- PayPal client secret
- SMTP / Resend API key for `send-email`
