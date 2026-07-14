# Hostinger deployment — AB-2-Z Store

Static Vite SPA on Hostinger with Supabase as the backend.

## Build

```bash
npm ci
npm run build
```

Output: `dist/`

Vite embeds `VITE_*` at **build time**. Use `.env.production` before building — see [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md). Never put `SUPABASE_SERVICE_ROLE_KEY` in the frontend build.

## Upload

1. Open Hostinger File Manager or FTP for `ab-2-z.store`.
2. Upload **contents** of `dist/` to `public_html` (document root).
3. Ensure `index.html`, `assets/`, `robots.txt`, and `sitemap.xml` are at the root.

## SPA routing (required)

Add / update `.htaccess` in the document root:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

## Supabase

1. Apply migrations `001` → `007` (SQL editor or CLI) — see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md).
2. Auth Site URL: `https://ab-2-z.store`; redirect allow list: `https://ab-2-z.store/**`
3. Promote an admin user; seed catalog: `npm run seed:supabase` (service role in local `.env` only).

## DNS & SSL

Point `ab-2-z.store` A/CNAME to Hostinger (hPanel). Enable Let’s Encrypt SSL.

## Post-deploy smoke

- `/` loads; `/shop` and product deep links work (rewrite OK)
- `/admin` redirects guests to login
- COD test order + inventory decrement
- `/health` shows env status

Full checklist: [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md)

## Performance notes

- Lazy routes / Vite code-splitting are enabled
- React Query caches catalog and orders
- Compress images before Storage upload (admin products)
