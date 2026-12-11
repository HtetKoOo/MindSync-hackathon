-- KBU-Canteen: orders that are not paid within 15 minutes are cancelled automatically. Run once.
create or replace function public.expire_unpaid_orders() returns void
language sql security definer set search_path = public as $$
  update public.orders set status = 'cancelled', updated_at = now()
  where status = 'pending' and payment_status = 'unpaid' and created_at < now() - interval '15 minutes';
$$;
revoke execute on function public.expire_unpaid_orders from public, anon;
grant execute on function public.expire_unpaid_orders to authenticated;
