# Admin Guide — AB-2-Z Store

## Access

1. Create an account on the storefront.
2. Promote the profile to admin (SQL):

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

3. Visit `/admin`.

Roles: `admin`, `manager`, `support`, `customer`.

## Products

- **Create** — form at top of Products page; multi-image upload to Supabase Storage (`products` bucket) with compression.
- **Edit / Delete / Duplicate** — row actions.
- **Bulk delete** — select checkboxes.
- **Import / Export CSV** — Papa Parse based; SKU + name required on import.

## Inventory

Use **Admin → Inventory**. Restock adjusts stock via `productDb.adjustStock` (RPC-backed) and records `stock_history`.

## Orders

Update status on **Admin → Orders** (`orderDb.updateStatus`). Customers get an in-app notification on status change.

## Reviews

Moderate pending reviews (`approved` / `rejected`), reply as admin.

## Coupons / Banners / FAQs / Settings

Editable when Supabase is configured. Site settings key `site` stores business name, contact, tax, shipping, social, logos.

## Support & Chat

- Customer opens tickets from Account → Support.
- Admin replies from Admin → Support tickets / Chat.

## Broadcasts

Admin Notifications → send system-wide notifications (`notificationDb.broadcast`).
