# API Reference (client services)

All production data access goes through `src/services/supabase/*`.

## Auth — `authService`

| Method | Description |
|--------|-------------|
| `signUp({email,password,name})` | Email signup + profile trigger |
| `signIn({email,password})` | Password login |
| `signInWithGoogle()` | OAuth (enable Google in Supabase Dashboard) |
| `signOut()` | End session |
| `resetPassword(email)` | Email reset link |
| `updatePassword(password)` | From recovery session |
| `updateProfile(id, patch)` | Profile fields |
| `getSession()` / `getProfile(id)` | Session bootstrap |

## Catalog — `productDb`

`list`, `getAllActive`, `getBySlug`, `searchSuggestions`, `listCategories`, `getCategoryBySlug`, `create`, `update`, `remove`, `bulkDelete`, `duplicate`, `adjustStock`.

Falls back to local seed JSON when Supabase env is missing (read-only UX continuity).

## Cart / Wishlist — `cartDb`, `wishlistDb`

DB persistence for authenticated users; localStorage for guests; `mergeGuestCart` on login.

## Orders — `orderDb`

`create`, `listForUser`, `listAll`, `updateStatus` (notifies customer).

## Reviews / Support / Notifications / Settings / Analytics / Storage

See corresponding `*Service.js` / `*Db` modules under `src/services/supabase/`.

## Recommended Edge Functions (future)

| Function | Trigger | Purpose |
|----------|---------|---------|
| `order-email` | `orders` INSERT | Order confirmation email |
| `shipping-email` | `orders` status UPDATE | Shipping / delivered |
| `delete-account` | HTTPS | GDPR hard delete with service role |
| `rate-limit` | HTTPS | Throttle public contact/newsletter |

## Rate limiting / validation

- Client forms use React Hook Form validation
- RLS blocks unauthorized writes
- For production rate limits, add Supabase Edge middleware or Cloudflare WAF in front of the domain
