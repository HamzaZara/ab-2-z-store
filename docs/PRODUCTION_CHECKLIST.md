# Production checklist — AB-2-Z Store

## Deploy

- [ ] Migrations `001`–`007` applied on Supabase
- [ ] Storage buckets + policies (`002_storage.sql`)
- [ ] Auth Site URL + redirect URLs include `https://ab-2-z.store`
- [ ] Google provider enabled (optional) — see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- [ ] `.env.production` filled; no service role in `VITE_*` vars — [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md)
- [ ] Admin profile promoted via SQL
- [ ] Catalog seeded (`npm run seed:supabase`)
- [ ] `npm ci && npm run build` succeeds
- [ ] Upload `dist/` to Hostinger document root — [HOSTINGER_DEPLOY.md](./HOSTINGER_DEPLOY.md)
- [ ] `.htaccess` SPA rewrite in place
- [ ] SSL active on `ab-2-z.store`
- [ ] `/robots.txt` and `/sitemap.xml` reachable
- [ ] `/health` shows env status

## Commerce smoke

- [ ] Home, shop, product, cart, COD checkout
- [ ] Inventory decrements on order
- [ ] Shipping quotes (standard / express / pickup)
- [ ] Tax rates correct for IE VAT
- [ ] Coupons / gift cards validate
- [ ] Invoice PDF / PNG / JPG / print (admin invoices)
- [ ] Login, Google (if enabled), admin create product + order status

## Content & SEO

- [ ] Product / category metadata
- [ ] Blog published posts (if using)
- [ ] Canonical URLs + Open Graph
- [ ] Contact email/phone correct

## Ops & security

- [ ] Error boundary + `/500` + `/offline`
- [ ] Backups — [BACKUP.md](./BACKUP.md)
- [ ] Rollback — [ROLLBACK_PLAN.md](./ROLLBACK_PLAN.md)
- [ ] RLS enabled; admin routes role-gated — [SECURITY.md](./SECURITY.md)
- [ ] Stripe/PayPal keys only if going live with cards
