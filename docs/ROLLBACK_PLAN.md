# Rollback plan

## Frontend (Hostinger)

1. Keep previous `dist` zip named `dist-YYYYMMDD.zip`.
2. If a bad deploy: delete current root assets, re-upload previous zip contents.
3. Clear CDN/browser cache if Hostinger cache enabled.
4. Verify `/` and a deep link (`/shop`).

## Database

1. Prefer additive migrations only (as in `001`–`007`).
2. If a migration fails mid-way: fix forward with a new migration; avoid dropping production tables.
3. Catastrophic: restore latest Supabase backup to a new project, update `VITE_SUPABASE_*`, rebuild, redeploy.

## Feature flags (payments)

- COD remains active without Stripe/PayPal keys.
- Remove `VITE_STRIPE_*` / `VITE_PAYPAL_*` and rebuild to disable card adapters instantly.

## Communication

- Status note on homepage announcement if downtime > 15 minutes.
- Notify open ticket customers via support email.
