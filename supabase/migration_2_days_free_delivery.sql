-- KBU-Canteen: opening days per shop + free dorm delivery. Run once in Supabase SQL Editor.

-- 0 = Sunday, 1 = Monday ... 6 = Saturday (Bangkok time)
alter table public.shops add column if not exists open_days int[] not null default '{0,1,2,3,4,5,6}';

-- Dorm delivery is free for everyone
update public.shops set delivery_fee = 0;
alter table public.shops alter column delivery_fee set default 0;

-- Demo: Boat Noodles only opens Monday to Thursday, Halal Kitchen is closed on Sundays
update public.shops set open_days = '{1,2,3,4}' where name_en = 'Boat Noodles';
update public.shops set open_days = '{1,2,3,4,5,6}' where name_en = 'Halal Kitchen';

create or replace function public.place_order(
  p_shop_id uuid, p_type public.order_type, p_pickup text, p_dorm text, p_note text, p_phone text, p_items jsonb
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_shop public.shops;
  v_order_id uuid;
  v_subtotal numeric := 0;
  v_item record;
  v_menu public.menu_items;
  v_pickup timestamptz;
  v_name text;
  v_today int := extract(dow from (now() at time zone 'Asia/Bangkok'))::int;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  select * into v_shop from public.shops where id = p_shop_id and is_active;
  if not found then raise exception 'Shop not found'; end if;
  if not v_shop.is_open or not (v_today = any(v_shop.open_days)) then raise exception 'This shop is closed today'; end if;
  if coalesce(v_shop.promptpay_id, '') = '' then raise exception 'This shop has not set up PromptPay yet, so it cannot take orders'; end if;
  if p_type = 'delivery' then
    if not v_shop.delivery_available then raise exception 'This shop does not deliver'; end if;
    if coalesce(trim(p_dorm), '') = '' then raise exception 'Please enter your dorm and room'; end if;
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

  update public.orders set subtotal = v_subtotal, delivery_fee = 0, total = v_subtotal where id = v_order_id;
  return v_order_id;
end; $$;

revoke execute on function public.place_order from public, anon;
grant execute on function public.place_order to authenticated;
