-- Allow storefront to create payments / queue emails during checkout

create policy "Checkout insert payments"
  on public.payments for insert
  with check (
    public.is_staff()
    or order_id is null
    or exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.user_id = auth.uid() or o.user_id is null)
    )
  );

create policy "Checkout insert payment tx"
  on public.payment_transactions for insert
  with check (
    public.is_staff()
    or exists (
      select 1 from public.payments p
      join public.orders o on o.id = p.order_id
      where p.id = payment_id
        and (o.user_id = auth.uid() or o.user_id is null)
    )
  );

create policy "Queue outbound emails"
  on public.email_logs for insert
  with check (true);
