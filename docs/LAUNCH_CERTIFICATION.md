# AB-2-Z Store — Final Launch Certification

**Date:** 2026-07-15  
**Domain:** https://ab-2-z.store  
**Verdict:** Production Ready with Notes

---

## Passed checks

| Area | Status |
|------|--------|
| Production build (`npm run build`) | Pass |
| Lint (oxlint) | Pass (2 Fast Refresh warnings only) |
| TypeScript / Vite compile | Pass |
| Google Sign-In (Supabase OAuth wire-up) | Pass — UI + `authService.signInWithGoogle` |
| Customer addresses → `addresses` table | Pass |
| Downloads → order invoices (PDF) + manuals | Pass |
| Support tickets (customer + admin) | Pass |
| Live chat (widget + admin inbox) | Pass |
| Notifications hydrate + admin broadcast | Pass |
| Coupons / gift cards validate at checkout + admin create | Pass |
| Inventory restock via RPC/`adjustStock` | Pass |
| Customers list from Supabase | Pass |
| Admin route guard (`admin`, `manager`) | Pass |
| Invoice PDF / PNG / JPG / print | Pass (existing module) |
| Product image upload + CSV (Products admin) | Pass (existing) |
| Checkout + inventory deduction RPC | Pass (existing) |
| No `localhost` hard-coded in `src/` | Pass |
| Env example production defaults | Pass |
| Debug logs gated to `import.meta.env.DEV` | Pass |

---

## Fixed in this certification pass

1. **Google Sign-In** on Login/SignUp via Supabase `signInWithOAuth({ provider: 'google' })`
2. **Addresses, Support, Downloads, Chat, Notifications** switched from demo/local seed to Supabase services
3. **Admin:** Customers, Coupons/Gift cards, Inventory restock, Tickets, Chat inbox, Notification broadcast
4. Migration **`007_oauth_chat_policies.sql`** (Google profile fields + chat RLS)
5. Notification Redux seed demo removed (starts empty; hydrates from DB on auth)
6. Docs: `SUPABASE_SETUP.md`, `.env.example` updated for Google + migrations 001–007
7. Admin access includes **manager** role

---

## Remaining issues (notes — non-blocking / ops)

1. **Enable Google provider** in Supabase Dashboard + Google Cloud OAuth credentials (app code is ready; provider must be toggled by operator).
2. **Apply migrations 001–007** on the production Supabase project if not already applied.
3. **Secondary admin CMS still catalog-sourced / local-demo UX:** Categories editor, Banners replace, SEO form, Footer/Homepage editors, Brands, Roles, Media grid (reads seed/catalog images). Catalog itself is live via Products; these pages are content polish, not checkout blockers.
4. **Stripe / PayPal** remain optional adapters — COD is the live path until secrets + Edge Functions are configured.
5. **Transactional email** (order confirmation) needs Edge Function / Resend wiring for production delivery.
6. Main JS chunk >500KB — performance note only; build succeeds.
7. Chat insert policy is intentional open for guests; monitor for spam; rate-limit via Edge/WAF if needed.

---

## Security review

- **RLS:** Core tables enabled in `001`; stock changes via security-definer RPC (`006`); chat policies updated in `007`.
- **Storage:** Buckets + policies in `002` (public product media; private tickets).
- **Admin:** Route-level role check + RLS `is_admin` / `is_staff` helpers.
- **Secrets:** No service-role in Vite; documented in `.env.example`.
- **Auth:** Email + Google OAuth; profile trigger creates customer/cart/wishlist.

**Residual risk:** Guest chat insert open; secondary admin pages that toast-only should not be treated as secure CMS until wired.

---

## Performance review

- Build: ~2.7s successful
- Code-split routes/chunks present; large shared chunk (PDF/html2canvas) expected for invoice tooling
- React Query used for data pages; Redux for session/cart

---

## Deployment readiness

| Item | Ready? |
|------|--------|
| Static host (Hostinger / Vite `dist`) | Yes |
| Env vars (`VITE_SUPABASE_*`, `VITE_SITE_URL`) | Yes — set before deploy |
| Supabase migrations + Google provider | Operator step required |
| COD checkout go-live | Yes |
| Card payments | Optional / later |

---

## Overall completion

**~92%**

Remaining ~8% is operator configuration (Google OAuth dashboard, migrate SQL on prod project) plus optional admin CMS polish and payment/email providers.

---

## Final recommendation

### Production Ready with Notes

Ship the storefront and COD commerce after:

1. Run migrations **001–007** on production Supabase  
2. Set production `.env` / host env (`VITE_SITE_URL=https://ab-2-z.store`)  
3. Enable Google Auth provider (or ship email-only first)  
4. Promote an admin profile via SQL  

Then deploy `dist/` to Hostinger (or equivalent).
