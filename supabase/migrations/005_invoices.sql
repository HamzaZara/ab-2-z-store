-- Invoice & Quotation generator (standalone from ecommerce orders)

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  document_type text not null default 'invoice'
    check (document_type in ('invoice','quotation','estimate','proforma')),
  invoice_number text not null,
  status text not null default 'pending'
    check (status in ('draft','pending','paid','cancelled','sent')),
  currency text not null default 'EUR',
  invoice_date date not null default current_date,
  due_date date,
  order_number text,
  reference_number text,
  sales_person text,
  shop jsonb not null default '{}'::jsonb,
  customer jsonb not null default '{}'::jsonb,
  items jsonb not null default '[]'::jsonb,
  discount jsonb default '{"type":"none","value":0}'::jsonb,
  tax jsonb default '{"mode":"percentage","value":0,"label":"VAT"}'::jsonb,
  shipping numeric(12,2) default 0,
  extra_charges jsonb default '[]'::jsonb,
  notes text,
  terms text,
  branding jsonb default '{}'::jsonb,
  template text default 'classic',
  subtotal numeric(12,2) default 0,
  discount_total numeric(12,2) default 0,
  tax_total numeric(12,2) default 0,
  grand_total numeric(12,2) default 0,
  amount_paid numeric(12,2) default 0,
  balance_due numeric(12,2) default 0,
  round_off numeric(12,2) default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists invoices_number_idx on public.invoices (invoice_number);
create index if not exists invoices_date_idx on public.invoices (invoice_date desc);
create index if not exists invoices_status_idx on public.invoices (status);
create index if not exists invoices_type_idx on public.invoices (document_type);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  product_name text,
  description text,
  sku text,
  quantity numeric(12,3) not null default 1,
  unit text default 'pcs',
  unit_price numeric(12,2) not null default 0,
  discount numeric(12,2) default 0,
  tax numeric(12,2) default 0,
  line_total numeric(12,2) default 0,
  sort_order int default 0
);

alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;

create policy "Admin invoices all" on public.invoices
  for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin invoice items all" on public.invoice_items
  for all using (public.is_admin()) with check (public.is_admin());
