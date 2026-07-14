-- AB-2-Z Store — production schema
-- Run in Supabase SQL Editor or via supabase db push

create extension if not exists "pgcrypto";

-- Roles lookup
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  permissions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

insert into public.roles (name, permissions) values
  ('admin', '["*"]'::jsonb),
  ('manager', '["products","orders","inventory","reviews"]'::jsonb),
  ('support', '["chat","tickets","reviews"]'::jsonb),
  ('customer', '["storefront"]'::jsonb)
on conflict (name) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  phone text,
  role text not null default 'customer' references public.roles(name),
  avatar_url text,
  newsletter_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  logo_url text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  image_url text,
  banner_url text,
  icon text,
  seo_title text,
  seo_description text,
  seo_keywords text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  image_url text,
  is_active boolean not null default true,
  unique (category_id, slug)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  sku text unique not null,
  barcode text,
  description text,
  brand_id uuid references public.brands(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  subcategory_id uuid references public.subcategories(id) on delete set null,
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2),
  sale_price numeric(12,2),
  discount numeric(5,2) default 0,
  stock int not null default 0,
  low_stock_threshold int not null default 5,
  weight numeric(10,2),
  dimensions jsonb default '{}'::jsonb,
  specifications jsonb default '{}'::jsonb,
  features jsonb default '[]'::jsonb,
  tags text[] default '{}',
  type text check (type in ('commercial','domestic')),
  voltage text,
  capacity text,
  power text,
  color text,
  material text,
  rating numeric(3,2) default 0,
  review_count int not null default 0,
  views int not null default 0,
  featured boolean not null default false,
  best_seller boolean not null default false,
  is_latest boolean not null default false,
  popular boolean not null default false,
  deal_of_week boolean not null default false,
  flash_sale boolean not null default false,
  is_active boolean not null default true,
  seo_title text,
  seo_description text,
  warranty text,
  shipping_info text,
  related_product_ids uuid[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text,
  sort_order int not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid unique not null references public.products(id) on delete cascade,
  stock int not null default 0,
  reserved int not null default 0,
  low_stock_threshold int not null default 5,
  updated_at timestamptz not null default now()
);

create table if not exists public.stock_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  change_amount int not null,
  reason text,
  previous_stock int,
  new_stock int,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text,
  full_name text,
  phone text,
  line1 text not null,
  line2 text,
  city text not null,
  county text,
  eircode text,
  country text not null default 'Ireland',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete cascade,
  guest_token text unique,
  coupon_code text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity int not null check (quantity > 0),
  unique (cart_id, product_id)
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (wishlist_id, product_id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references public.profiles(id) on delete set null,
  guest_email text,
  status text not null default 'pending'
    check (status in ('pending','confirmed','processing','packed','shipped','delivered','cancelled','refunded','returned')),
  subtotal numeric(12,2) not null,
  discount numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  shipping numeric(12,2) not null default 0,
  grand_total numeric(12,2) not null,
  currency text not null default 'EUR',
  shipping_address jsonb,
  billing_address jsonb,
  delivery_method text default 'standard',
  payment_method text default 'cod',
  coupon_code text,
  notes text,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  sku text,
  unit_price numeric(12,2) not null,
  quantity int not null,
  line_total numeric(12,2) not null
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  total_orders int not null default 0,
  total_spent numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  rating int not null check (rating between 1 and 5),
  title text,
  comment text,
  verified_purchase boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  likes int not null default 0,
  admin_reply text,
  reported boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.review_images (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  url text not null
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text not null check (type in ('percent','fixed','shipping','giftcard')),
  value numeric(12,2) not null,
  min_order numeric(12,2) not null default 0,
  label text,
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit int,
  used_count int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  status text not null default 'active',
  source text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text default 'system',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text unique not null,
  user_id uuid references public.profiles(id) on delete set null,
  subject text not null,
  status text not null default 'open' check (status in ('open','pending','closed')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  body text not null,
  attachment_url text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id text not null,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_role text default 'guest',
  body text not null,
  attachment_url text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  subtitle text,
  image_url text,
  link_url text,
  cta_label text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  is_active boolean not null default true
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text,
  entity_id text,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  table_name text,
  record_id text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_products_sku on public.products(sku);
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_name_trgm on public.products using gin (to_tsvector('english', coalesce(name,'') || ' ' || coalesce(description,'')));
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_notifications_user on public.notifications(user_id);

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated on public.profiles;
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists products_updated on public.products;
create trigger products_updated before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists orders_updated on public.orders;
create trigger orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

-- Auto profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'customer')
  );
  insert into public.wishlists (user_id) values (new.id);
  insert into public.carts (user_id) values (new.id);
  insert into public.customers (profile_id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin','manager')
  );
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin','manager','support')
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.brands enable row level security;
alter table public.inventory enable row level security;
alter table public.stock_history enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.addresses enable row level security;
alter table public.reviews enable row level security;
alter table public.review_images enable row level security;
alter table public.coupons enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.notifications enable row level security;
alter table public.support_tickets enable row level security;
alter table public.ticket_messages enable row level security;
alter table public.chat_messages enable row level security;
alter table public.settings enable row level security;
alter table public.banners enable row level security;
alter table public.faqs enable row level security;
alter table public.activity_logs enable row level security;
alter table public.audit_logs enable row level security;
alter table public.customers enable row level security;
alter table public.roles enable row level security;

-- Public read catalog
create policy "Public read products" on public.products for select using (is_active = true or public.is_admin());
create policy "Admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read product images" on public.product_images for select using (true);
create policy "Admin write product images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read categories" on public.categories for select using (is_active = true or public.is_admin());
create policy "Admin write categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read subcategories" on public.subcategories for select using (is_active = true or public.is_admin());
create policy "Admin write subcategories" on public.subcategories for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read brands" on public.brands for select using (is_active = true or public.is_admin());
create policy "Admin write brands" on public.brands for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read banners" on public.banners for select using (is_active = true or public.is_admin());
create policy "Admin write banners" on public.banners for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read faqs" on public.faqs for select using (is_active = true or public.is_admin());
create policy "Admin write faqs" on public.faqs for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read settings" on public.settings for select using (true);
create policy "Admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read coupons active" on public.coupons for select using (is_active = true or public.is_admin());
create policy "Admin write coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- Profiles
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id or public.is_staff());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admin manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Cart / wishlist / addresses
create policy "Own carts" on public.carts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own cart items" on public.cart_items for all using (
  exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())
) with check (
  exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())
);

create policy "Own wishlists" on public.wishlists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own wishlist items" on public.wishlist_items for all using (
  exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid())
) with check (
  exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid())
);

create policy "Own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Orders
create policy "Own orders read" on public.orders for select using (auth.uid() = user_id or public.is_staff());
create policy "Create own orders" on public.orders for insert with check (auth.uid() = user_id or user_id is null);
create policy "Staff update orders" on public.orders for update using (public.is_staff());

create policy "Order items read" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff()))
);
create policy "Order items insert" on public.order_items for insert with check (true);

-- Reviews
create policy "Public approved reviews" on public.reviews for select using (status = 'approved' or auth.uid() = user_id or public.is_staff());
create policy "Users create reviews" on public.reviews for insert with check (auth.uid() = user_id);
create policy "Staff moderate reviews" on public.reviews for update using (public.is_staff() or auth.uid() = user_id);

create policy "Review images read" on public.review_images for select using (true);
create policy "Review images write" on public.review_images for insert with check (auth.uid() is not null);

-- Notifications
create policy "Own notifications" on public.notifications for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

-- Support
create policy "Own tickets" on public.support_tickets for select using (auth.uid() = user_id or public.is_staff());
create policy "Create tickets" on public.support_tickets for insert with check (auth.uid() = user_id);
create policy "Staff update tickets" on public.support_tickets for update using (public.is_staff());

create policy "Ticket messages" on public.ticket_messages for select using (
  exists (select 1 from public.support_tickets t where t.id = ticket_id and (t.user_id = auth.uid() or public.is_staff()))
);
create policy "Ticket messages insert" on public.ticket_messages for insert with check (auth.uid() = sender_id);

-- Chat
create policy "Chat read" on public.chat_messages for select using (public.is_staff() or sender_id = auth.uid() or sender_id is null);
create policy "Chat insert" on public.chat_messages for insert with check (true);

-- Inventory / logs / customers / newsletter
create policy "Admin inventory" on public.inventory for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin stock history" on public.stock_history for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin customers" on public.customers for all using (public.is_staff()) with check (public.is_staff());
create policy "Newsletter insert public" on public.newsletter_subscribers for insert with check (true);
create policy "Admin newsletter" on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin activity" on public.activity_logs for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin audit" on public.audit_logs for all using (public.is_admin()) with check (public.is_admin());
create policy "Read roles" on public.roles for select using (true);

-- Default settings
insert into public.settings (key, value) values
  ('site', '{
    "businessName":"AB-2-Z Store",
    "domain":"https://ab-2-z.store",
    "email":"kabhishek144@yahoo.com",
    "phone":"+353871804119",
    "currency":"EUR",
    "timezone":"Europe/Dublin",
    "taxRate":0.23,
    "flatShipping":9.99,
    "expressShipping":19.99,
    "freeShippingThreshold":150,
    "logoUrl":"/favicon.svg",
    "faviconUrl":"/favicon.svg",
    "social":{"facebook":"https://facebook.com","instagram":"https://instagram.com","twitter":"https://twitter.com","youtube":"https://youtube.com"},
    "footerText":"Commercial kitchen & home essentials"
  }'::jsonb)
on conflict (key) do nothing;

insert into public.coupons (code, type, value, min_order, label) values
  ('WELCOME10','percent',10,50,'10% off orders over €50'),
  ('SAVE25','fixed',25,200,'€25 off orders over €200'),
  ('FREESHIP','shipping',0,0,'Free shipping'),
  ('GIFT50','giftcard',50,50,'€50 gift card credit')
on conflict (code) do nothing;
