# Supabase Setup — AB-2-Z Store

## 1. Create project

1. Go to [https://supabase.com](https://supabase.com) and create a project (region close to Ireland if possible).
2. Copy **Project URL** and **anon public** key.

## 2. Environment

Create `.env` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
VITE_SITE_URL=https://ab-2-z.store
VITE_CONTACT_EMAIL=kabhishek144@yahoo.com
VITE_CONTACT_PHONE=+353871804119
```

For local development only, you may set `VITE_SITE_URL=http://127.0.0.1:5173`.

Never expose the service role key in the Vite client bundle. Use it only for seed scripts / Edge Functions.

## 3. Run SQL migrations

In Supabase **SQL Editor**, run in order:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_storage.sql`
3. `supabase/migrations/003_launch_infrastructure.sql`
4. `supabase/migrations/004_phase4_client_policies.sql`
5. `supabase/migrations/005_invoices.sql`
6. `supabase/migrations/006_stock_decrement_rpc.sql`
7. `supabase/migrations/007_oauth_chat_policies.sql`

## 4. Auth settings

### Email

Authentication → Providers → Email:

- Enable Email provider
- Confirm email (recommended for production)
- Set Site URL to your domain (`https://ab-2-z.store`)
- Add redirect URLs: `http://127.0.0.1:5173/**`, `https://ab-2-z.store/**`

### Google Sign-In

1. Authentication → Providers → **Google** → Enable
2. Create OAuth credentials in [Google Cloud Console](https://console.cloud.google.com/)
3. Authorized redirect URI: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
4. Paste Client ID + Client Secret into Supabase Google provider
5. Ensure Site URL / redirect allow list includes `https://ab-2-z.store/account` and login/signup origins

## 5. Create first admin

1. Sign up via the storefront (`/signup`) with your admin email (or Google).
2. In SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'you@example.com';
```

## 6. Seed catalog

```bash
node --env-file=.env scripts/seed-supabase.mjs
```

## 7. Storage

Buckets created by migration `002_storage.sql`:

- `products` (public)
- `banners` (public)
- `brands` (public)
- `reviews` (public)
- `tickets` (private)
- `avatars` (public)

Product image uploads from Admin → Products use the `products` bucket with authenticated/admin policies.

## 8. Emails

Supabase sends auth emails (signup verification, password reset) by default.

For transactional commerce emails (orders, shipping), configure:

- Supabase Auth Hook + Edge Function, or
- Resend / Postmark from an Edge Function listening to `orders` inserts

See `docs/API_REFERENCE.md` for hooks outline.

## 9. Verify

```bash
npm run build
npm run preview
```

- Sign up / Google / login
- Place an order (COD) — inventory decrements via RPC
- Open `/admin` as admin or manager
- Create a product with image upload
- Open support ticket / live chat / addresses
