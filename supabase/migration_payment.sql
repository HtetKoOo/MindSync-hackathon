-- KBU-Canteen: PromptPay payment. Run once in Supabase SQL Editor (after schema.sql).
-- Every order must be paid by PromptPay and confirmed by the shop before it can be accepted.

alter table public.shops add column if not exists promptpay_id text;
alter table public.orders add column if not exists payment_status text not null default 'unpaid'
  check (payment_status in ('unpaid', 'claimed', 'paid'));
alter table public.orders add column if not exists paid_at timestamptz;

-- place_order: the shop must have PromptPay set up
create or replace function public.place_order(
  p_shop_id uuid, p_type public.order_type, p_pickup text, p_dorm text, p_note text, p_phone text, p_items jsonb
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_shop public.shops;
  v_order_id uuid;
  v_subtotal numeric := 0;
  v_fee numeric := 0;
  v_item record;
  v_menu public.menu_items;
  v_pickup timestamptz;
  v_name text;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  select * into v_shop from public.shops where id = p_shop_id and is_active;
  if not found then raise exception 'Shop not found'; end if;
  if not v_shop.is_open then raise exception 'This shop is closed right now'; end if;
  if coalesce(v_shop.promptpay_id, '') = '' then raise exception 'This shop has not set up PromptPay yet, so it cannot take orders'; end if;
  if p_type = 'delivery' then
    if not v_shop.delivery_available then raise exception 'This shop does not deliver'; end if;
    if coalesce(trim(p_dorm), '') = '' then raise exception 'Please enter your dorm and room'; end if;
    v_fee := v_shop.delivery_fee;
  end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then raise exception 'Your cart is empty'; end if;

  if coalesce(p_pickup, '') <> '' then
    v_pickup := (((now() at time zone 'Asia/Bangkok')::date + p_pickup::time) at time zone 'Asia/Bangkok');
  end if;

  select full_name into v_name from public.profiles where id = auth.uid();

  insert into public.orders (user_id, shop_id, type, pickup_time, dorm_address, note, customer_name, customer_phone)
  values (auth.uid(), p_shop_id, p_type, v_pickup, nullif(trim(p_dorm), ''), nullif(trim(p_note), ''), v_name, nullif(trim(p_phone), ''))
  returning id into v_order_id;

  for v_item in select * from jsonb_to_recordset(p_items) as x(menu_item_id uuid, quantity int) loop
    select * into v_menu from public.menu_items where id = v_item.menu_item_id and shop_id = p_shop_id;
    if not found then raise exception 'An item is no longer on the menu'; end if;
    if not v_menu.is_available then raise exception '% is sold out', v_menu.name_en; end if;
    if v_item.quantity is null or v_item.quantity < 1 or v_item.quantity > 20 then raise exception 'Invalid quantity'; end if;
    insert into public.order_items (order_id, menu_item_id, name_th, name_en, emoji, price, quantity)
    values (v_order_id, v_menu.id, v_menu.name_th, v_menu.name_en, v_menu.emoji, v_menu.price, v_item.quantity);
    v_subtotal := v_subtotal + v_menu.price * v_item.quantity;
  end loop;

  update public.orders set subtotal = v_subtotal, delivery_fee = v_fee, total = v_subtotal + v_fee where id = v_order_id;
  return v_order_id;
end; $$;

-- set_order_status: the shop can only accept/cook an order after payment is confirmed
create or replace function public.set_order_status(p_order_id uuid, p_status public.order_status) returns void
language plpgsql security definer set search_path = public as $$
declare v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id;
  if not found then raise exception 'Order not found'; end if;
  if public.owns_shop(v_order.shop_id) or public.is_admin() then
    if p_status in ('accepted', 'preparing', 'ready', 'completed') and v_order.payment_status <> 'paid' then
      raise exception 'Confirm the PromptPay payment before accepting this order';
    end if;
    update public.orders set status = p_status, updated_at = now() where id = p_order_id;
  elsif v_order.user_id = auth.uid() and p_status = 'cancelled' and v_order.status = 'pending' and v_order.payment_status = 'unpaid' then
    update public.orders set status = 'cancelled', updated_at = now() where id = p_order_id;
  else
    raise exception 'Not allowed';
  end if;
end; $$;

-- Customer: "I have paid"
create or replace function public.claim_payment(p_order_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.orders set payment_status = 'claimed', updated_at = now()
  where id = p_order_id and user_id = auth.uid() and status = 'pending' and payment_status = 'unpaid';
  if not found then raise exception 'This order cannot be marked as paid'; end if;
end; $$;

-- Shop: confirm the money arrived (or say it did not)
create or replace function public.confirm_payment(p_order_id uuid, p_received boolean) returns void
language plpgsql security definer set search_path = public as $$
declare v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id;
  if not found then raise exception 'Order not found'; end if;
  if not (public.owns_shop(v_order.shop_id) or public.is_admin()) then raise exception 'Not allowed'; end if;
  if p_received then
    update public.orders set payment_status = 'paid', paid_at = now(), updated_at = now() where id = p_order_id;
  else
    update public.orders set payment_status = 'unpaid', updated_at = now() where id = p_order_id;
  end if;
end; $$;

revoke execute on function public.place_order, public.set_order_status, public.claim_payment, public.confirm_payment from public, anon;
grant execute on function public.place_order, public.set_order_status, public.claim_payment, public.confirm_payment to authenticated;
