# Database Schema — AB-2-Z Store

Source of truth: `supabase/migrations/` (`001`–`007`). Core tables live in `001_initial_schema.sql`; later files add launch/blog/invoice tables, client policies, stock RPC, and OAuth/chat policy updates.

## Core tables

| Table | Purpose |
|-------|---------|
| `roles` | Role names + permissions JSON |
| `profiles` | User profile linked to `auth.users` |
| `brands` | Product brands |
| `categories` | Top-level categories + SEO |
| `subcategories` | Nested under categories |
| `products` | Catalog SKUs, pricing, flags, SEO |
| `product_images` | Gallery URLs |
| `inventory` | Stock snapshot |
| `stock_history` | Stock adjustments audit |
| `orders` / `order_items` | Checkout records |
| `customers` | Customer aggregates |
| `addresses` | Saved customer addresses |
| `carts` / `cart_items` | Persisted carts |
| `wishlists` / `wishlist_items` | Persisted wishlists |
| `reviews` / `review_images` | Ratings + moderation |
| `coupons` | Discounts / gift cards |
| `newsletter_subscribers` | Email list |
| `notifications` | In-app alerts |
| `support_tickets` / `ticket_messages` | Support |
| `chat_messages` | Live chat |
| `settings` | Key/value site config |
| `banners` / `faqs` | CMS content |
| `activity_logs` / `audit_logs` | Ops audit trail |

## Relationships (summary)

```
auth.users 1—1 profiles
categories 1—N subcategories
categories 1—N products
brands 1—N products
products 1—N product_images
products 1—1 inventory
profiles 1—N orders —N order_items — products
profiles 1—1 carts —N cart_items
profiles 1—1 wishlists —N wishlist_items
```

## RLS

- Public read for active catalog, banners, FAQs, settings
- Users manage own profile, cart, wishlist, addresses, tickets
- Staff (`admin` / `manager` / `support`) manage orders, reviews, chat
- Admins full write on products, inventory, coupons, settings

Helper functions: `is_admin()`, `is_staff()`.

## Order statuses

`pending` → `confirmed` → `processing` → `packed` → `shipped` → `delivered`

Also: `cancelled`, `refunded`, `returned`
