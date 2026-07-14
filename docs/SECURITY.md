# Security

## Auth & permissions

- Supabase Auth JWT; roles on `profiles.role`.
- Admin UI gated by `ProtectedRoute` + AdminLayout role check.
- RLS on orders, payments, products, tickets, etc. — staff vs customer policies.

## Input & XSS

- Prefer React text children (auto-escaped).
- Use `sanitizeText` / `escapeHtml` from `src/utils/security.js` for any HTML injection paths.
- Never `dangerouslySetInnerHTML` with user content.

## CSRF strategy

Bearer JWT + RLS (see `CSRF_STRATEGY` in `src/utils/security.js`). Classic cookie CSRF not used for API mutations. Webhooks must verify provider signatures in Edge Functions.

## Rate limiting

- Client helper `rateLimit()` for UX throttle.
- Production: Cloudflare / Hostinger rate limits + Edge Function quotas.

## Uploads

- Supabase Storage with bucket policies (`002_storage.sql`).
- Compress images client-side (`browser-image-compression`).
- Restrict MIME types in upload helpers.

## Secrets

- Anon key is public; never ship `service_role`.
- Stripe/PayPal secrets only in Edge Functions.

## RLS verification

After each migration, re-test:

1. Anon can read published products / blog
2. Anon cannot read other users’ orders
3. Customer can insert own cart / order
4. Admin (`is_admin()`) can update products & payments

## Audit

- `activity_logs` for admin actions
- `error_logs` for client ErrorBoundary
- `/admin/system` diagnostics
