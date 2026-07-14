# Backup

## Supabase (primary data)

1. **Daily** — enable Point-in-Time Recovery (Pro) or scheduled `pg_dump` via cron / CI.
2. **Weekly** — export Storage buckets (`products`, `banners`, `avatars`, `tickets`) to cold storage.
3. **Before migrations** — dashboard backup or `supabase db dump`.

### Manual dump

```bash
supabase db dump -f backup-$(date +%F).sql
# or
pg_dump "$DATABASE_URL" -Fc -f ab2z.dump
```

Store encrypted copies off-site.

## Application

- Git is the source of truth for the frontend.
- Tag releases (e.g. `v1.0.0-launch`).
- Keep the last 3 Hostinger `dist` upload zips locally.

## Orders / finance

- Export orders CSV from admin monthly.
- Export payments / transaction tables quarterly for accounting.

## Restore

1. Restore database from dump (or new staging project).
2. Re-apply storage policies if needed (`002_storage.sql`).
3. Confirm Auth users still link (`profiles.id` = `auth.users.id`).
4. Smoke-test login, catalog, and checkout.
5. Quarterly: restore drill on a staging Supabase project.
