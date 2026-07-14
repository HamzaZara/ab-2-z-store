-- Phase 4: payments, shipping, tax, blog, marketing, monitoring

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  provider text not null,
  provider_ref text,
  amount numeric(12,2) not null,
  currency text not null default 'EUR',
  status text not null default 'pending'
    check (status in ('pending','paid','failed','refunded','cancelled')),
  raw_payload jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  event text not null,
  status text,
  payload jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.shipping_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  countries text[] not null default '{IE}',
  is_active boolean not null default true
);

create table if not exists public.shipping_methods (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references public.shipping_zones(id) on delete cascade,
  code text unique not null,
  name text not null,
  type text not null check (type in ('flat','free','express','pickup','weight','price')),
  base_rate numeric(12,2) not null default 0,
  free_over numeric(12,2),
  min_order numeric(12,2) default 0,
  max_weight numeric(12,2),
  est_days_min int default 3,
  est_days_max int default 7,
  is_active boolean not null default true
);

create table if not exists public.tax_rates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null default 'IE',
  region text,
  rate numeric(6,4) not null,
  is_active boolean not null default true
);

alter table public.products add column if not exists tax_exempt boolean not null default false;
alter table public.orders add column if not exists payment_status text default 'pending';
alter table public.orders add column if not exists tracking_number text;
alter table public.orders add column if not exists estimated_delivery date;

create table if not exists public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text,
  content text,
  featured_image text,
  status text not null default 'draft' check (status in ('draft','published','scheduled')),
  published_at timestamptz,
  author_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.blog_categories(id) on delete set null,
  tags text[] default '{}',
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  template text not null,
  to_email text not null,
  subject text,
  status text not null default 'queued',
  meta jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  placement text default 'homepage',
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz
);

create table if not exists public.popups (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  cta_label text,
  cta_url text,
  is_active boolean not null default false
);

create table if not exists public.loyalty_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete cascade,
  points int not null default 0,
  tier text default 'bronze'
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid references public.profiles(id) on delete set null,
  code text unique not null,
  referred_email text,
  status text default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.abandoned_carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  email text,
  cart_snapshot jsonb,
  reminded_at timestamptz,
  recovered boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.error_logs (
  id uuid primary key default gen_random_uuid(),
  message text,
  stack text,
  path text,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Seed defaults
insert into public.shipping_zones (name, countries) values ('Ireland', '{IE}')
on conflict do nothing;

insert into public.shipping_methods (code, name, type, base_rate, free_over, est_days_min, est_days_max)
values
  ('standard', 'Standard Delivery', 'flat', 9.99, 150, 3, 7),
  ('express', 'Express Delivery', 'express', 19.99, null, 1, 3),
  ('pickup', 'Local Pickup', 'pickup', 0, null, 0, 1)
on conflict (code) do nothing;

insert into public.tax_rates (name, country, rate) values ('Ireland VAT', 'IE', 0.23)
on conflict do nothing;

insert into public.blog_categories (name, slug) values
  ('Kitchen Tips', 'kitchen-tips'),
  ('Commercial Guides', 'commercial-guides'),
  ('News', 'news')
on conflict (slug) do nothing;

-- RLS
alter table public.payments enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.shipping_zones enable row level security;
alter table public.shipping_methods enable row level security;
alter table public.tax_rates enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.email_logs enable row level security;
alter table public.announcements enable row level security;
alter table public.popups enable row level security;
alter table public.loyalty_accounts enable row level security;
alter table public.referrals enable row level security;
alter table public.abandoned_carts enable row level security;
alter table public.error_logs enable row level security;

create policy "Staff payments" on public.payments for all using (public.is_staff()) with check (public.is_staff());
create policy "Users read own payments" on public.payments for select using (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);
create policy "Staff payment tx" on public.payment_transactions for all using (public.is_staff()) with check (public.is_staff());

create policy "Public shipping zones" on public.shipping_zones for select using (is_active = true or public.is_admin());
create policy "Admin shipping zones" on public.shipping_zones for all using (public.is_admin()) with check (public.is_admin());
create policy "Public shipping methods" on public.shipping_methods for select using (is_active = true or public.is_admin());
create policy "Admin shipping methods" on public.shipping_methods for all using (public.is_admin()) with check (public.is_admin());
create policy "Public tax rates" on public.tax_rates for select using (is_active = true or public.is_admin());
create policy "Admin tax rates" on public.tax_rates for all using (public.is_admin()) with check (public.is_admin());

create policy "Public blog cats" on public.blog_categories for select using (true);
create policy "Admin blog cats" on public.blog_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "Public published posts" on public.blog_posts for select using (status = 'published' or public.is_admin());
create policy "Admin blog posts" on public.blog_posts for all using (public.is_admin()) with check (public.is_admin());

create policy "Public announcements" on public.announcements for select using (is_active = true or public.is_admin());
create policy "Admin announcements" on public.announcements for all using (public.is_admin()) with check (public.is_admin());
create policy "Public popups" on public.popups for select using (is_active = true or public.is_admin());
create policy "Admin popups" on public.popups for all using (public.is_admin()) with check (public.is_admin());

create policy "Own loyalty" on public.loyalty_accounts for select using (auth.uid() = user_id or public.is_admin());
create policy "Admin loyalty" on public.loyalty_accounts for all using (public.is_admin()) with check (public.is_admin());
create policy "Own referrals" on public.referrals for select using (auth.uid() = referrer_id or public.is_admin());
create policy "Admin email logs" on public.email_logs for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin abandoned" on public.abandoned_carts for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin errors" on public.error_logs for all using (public.is_admin()) with check (public.is_admin());
create policy "Insert errors" on public.error_logs for insert with check (true);
