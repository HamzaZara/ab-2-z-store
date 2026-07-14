-- Secure stock decrement for checkout (bypasses admin-only product update RLS)

create or replace function public.decrement_product_stock(
  p_product_id uuid,
  p_qty integer,
  p_reason text default 'order'
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  prev_stock integer;
  next_stock integer;
begin
  if p_qty is null or p_qty <= 0 then
    raise exception 'Quantity must be positive';
  end if;

  select stock into prev_stock from public.products where id = p_product_id for update;
  if prev_stock is null then
    raise exception 'Product not found';
  end if;

  next_stock := greatest(0, prev_stock - p_qty);

  update public.products set stock = next_stock, updated_at = now() where id = p_product_id;
  insert into public.inventory (product_id, stock)
  values (p_product_id, next_stock)
  on conflict (product_id) do update set stock = excluded.stock;

  insert into public.stock_history (product_id, change_amount, reason, previous_stock, new_stock, created_by)
  values (p_product_id, -p_qty, coalesce(p_reason, 'order'), prev_stock, next_stock, auth.uid());

  return next_stock;
end;
$$;

revoke all on function public.decrement_product_stock(uuid, integer, text) from public;
grant execute on function public.decrement_product_stock(uuid, integer, text) to authenticated, anon;
