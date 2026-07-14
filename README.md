# AB-2-Z Store

Ecommerce storefront for **[ab-2-z.store](https://ab-2-z.store)** — commercial kitchen equipment, home appliances, and décor.

**Backend:** Supabase (Auth, Postgres, Storage, Realtime)  
**Frontend:** React + Vite SPA (Hostinger static hosting)

## Stack

| Layer | Tech |
|--------|------|
| UI | React 19, Vite 8, Tailwind CSS 4 |
| Routing | React Router 7 |
| State | Redux Toolkit, TanStack React Query |
| Auth / data | Supabase JS client + RLS |
| Forms / UX | React Hook Form, Framer Motion, React Toastify, React Icons |
| Docs / PDF | React Helmet Async, jsPDF, html2canvas |
| Import | Papa Parse (CSV) |

## Quick start

```bash
npm install
cp .env.example .env   # add Supabase URL + anon key
npm run dev            # http://127.0.0.1:5173
```

Without Supabase env vars the catalog still renders from local seed data (read-only). Auth, carts, orders, and admin writes require Supabase.

### Build

```bash
npm run build
npm run preview
```

## Environment

Copy [`.env.example`](./.env.example). Details: [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md).

| Variable | Required for production |
|----------|-------------------------|
| `VITE_SUPABASE_URL` | Yes |
| `VITE_SUPABASE_ANON_KEY` | Yes |
| `VITE_SITE_URL` | Yes (`https://ab-2-z.store`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Seed scripts only — never in the browser |

## Supabase setup

1. Create a Supabase project.
2. Run migrations `001`–`007` in order (see [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md)).
3. Enable Email (and optionally Google) Auth.
4. Seed the catalog:

```bash
npm run seed:supabase
```

5. Promote an admin:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

There are **no hardcoded demo logins**. Create accounts via `/signup` or Google Sign-In.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local development |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Oxlint |
| `npm run seed:supabase` | Seed catalog into Supabase |
| `npm run seed` | Regenerate local seed catalog |
| `npm run generate:product-photos` | Download product images |
| `npm run generate:sitemap` | Regenerate sitemap |

## Features

- Storefront: shop, filters, product gallery, cart, COD checkout, coupons / gift cards
- Auth: email + Google (Supabase), account addresses, orders, downloads, support, notifications
- Live chat (Realtime) + admin inbox
- Admin: products (images, CSV), orders, inventory, coupons, tickets, invoices (PDF/PNG/JPG/print), analytics
- SEO: meta, OG, sitemap, robots; dark/light theme

## Coupons (seed / DB)

Typical demo codes when seeded: `WELCOME10`, `SAVE25`, `FREESHIP`, gift-card style codes. Manage live codes under **Admin → Coupons**.

## Project layout

```
src/
  admin/          Admin pages (products, orders, invoices, …)
  customer/       Account area
  components/     UI, chat, common
  contexts/       Auth, theme
  pages/          Storefront + auth
  redux/          Client state
  services/       Supabase, payments, PDF, marketing
  data/           Seed catalog (offline fallback)
supabase/migrations/   SQL schema + RLS (001–007)
docs/             Setup, deploy, schema, guides
public/           Static assets, robots, sitemap
```

## Documentation

| Doc | Topic |
|-----|--------|
| [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) | Project, Auth, Google, migrations |
| [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md) | Env vars |
| [docs/HOSTINGER_DEPLOY.md](docs/HOSTINGER_DEPLOY.md) | Deploy to Hostinger |
| [docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md) | Go-live checklist |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Tables overview |
| [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md) | Admin usage |
| [docs/API_REFERENCE.md](docs/API_REFERENCE.md) | Client services |
| [docs/SECURITY.md](docs/SECURITY.md) | Auth, RLS, secrets |
| [docs/BACKUP.md](docs/BACKUP.md) | Backups & restore |
| [docs/ROLLBACK_PLAN.md](docs/ROLLBACK_PLAN.md) | Rollback |
| [docs/LAUNCH_CERTIFICATION.md](docs/LAUNCH_CERTIFICATION.md) | Launch readiness status |

## Contact

- Email: kabhishek144@yahoo.com
- Phone: +353 87 180 4119
- Site: https://ab-2-z.store
