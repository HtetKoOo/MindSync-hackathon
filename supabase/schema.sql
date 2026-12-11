-- KBU-Canteen: KBU canteen ordering
-- Run this whole file once in Supabase: SQL Editor → New query → paste → Run.

-- ---------- Types ----------
create type public.user_role as enum ('user', 'shop', 'admin');
create type public.order_type as enum ('dine_in', 'takeaway', 'delivery');
create type public.order_status as enum ('pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled');

-- ---------- Tables ----------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  phone text,
  dorm text,
  role public.user_role not null default 'user',
  created_at timestamptz not null default now()
);

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  name_th text not null,
  name_en text not null,
  description text,
  emoji text not null default '🍜',
  color text not null default '#F97316',
  location text,
  phone text,
  open_time text default '07:00',
  close_time text default '16:00',
  is_open boolean not null default true,
  is_active boolean not null default true,
  delivery_available boolean not null default false,
  delivery_fee numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name_th text not null,
  name_en text not null,
  description text,
  category text,
  emoji text not null default '🍛',
  price numeric(10,2) not null check (price >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no bigint generated always as identity,
  user_id uuid not null references public.profiles(id) on delete cascade,
  shop_id uuid not null references public.shops(id) on delete cascade,
  type public.order_type not null,
  pickup_time timestamptz,
  dorm_address text,
  customer_name text,
  customer_phone text,
  note text,
  status public.order_status not null default 'pending',
  subtotal numeric(10,2) not null default 0,
  delivery_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  name_th text not null,
  name_en text not null,
  emoji text,
  price numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);

create table public.shop_reviews (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reviewer_name text,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (shop_id, user_id)
);

create table public.item_reviews (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reviewer_name text,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (menu_item_id, user_id)
);

create index on public.menu_items (shop_id);
create index on public.orders (shop_id, created_at desc);
create index on public.orders (user_id, created_at desc);
create index on public.shop_reviews (shop_id);
create index on public.item_reviews (menu_item_id);

-- ---------- Rating summaries ----------
create view public.shop_ratings with (security_invoker = on) as
  select shop_id, round(avg(rating)::numeric, 1) as avg_rating, count(*)::int as review_count
  from public.shop_reviews group by shop_id;

create view public.item_ratings with (security_invoker = on) as
  select menu_item_id, round(avg(rating)::numeric, 1) as avg_rating, count(*)::int as review_count
  from public.item_reviews group by menu_item_id;

-- ---------- Helpers ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.owns_shop(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.shops where id = sid and owner_id = auth.uid());
$$;

-- New sign-ups get a profile automatically
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)));
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Shop owners cannot change who owns the shop or its admin status
create or replace function public.protect_shop_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.owner_id := old.owner_id;
    new.is_active := old.is_active;
  end if;
  return new;
end; $$;

create trigger shops_protect before update on public.shops
  for each row execute function public.protect_shop_columns();

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.shop_reviews enable row level security;
alter table public.item_reviews enable row level security;

-- profiles: you see yourself; admins see everyone. Only name/phone/dorm are editable by the user.
create policy "profiles self read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles self update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated, anon;
grant update (full_name, phone, dorm) on public.profiles to authenticated;

-- shops
create policy "shops read" on public.shops for select
  using (is_active or owner_id = auth.uid() or public.is_admin());
create policy "shops admin insert" on public.shops for insert with check (public.is_admin());
create policy "shops owner/admin update" on public.shops for update
  using (owner_id = auth.uid() or public.is_admin());
create policy "shops admin delete" on public.shops for delete using (public.is_admin());

-- menu items
create policy "menu read" on public.menu_items for select using (true);
create policy "menu owner insert" on public.menu_items for insert with check (public.owns_shop(shop_id) or public.is_admin());
create policy "menu owner update" on public.menu_items for update using (public.owns_shop(shop_id) or public.is_admin());
create policy "menu owner delete" on public.menu_items for delete using (public.owns_shop(shop_id) or public.is_admin());

-- orders: created/updated only through the functions below
create policy "orders read" on public.orders for select
  using (user_id = auth.uid() or public.owns_shop(shop_id) or public.is_admin());
create policy "order items read" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id
    and (o.user_id = auth.uid() or public.owns_shop(o.shop_id) or public.is_admin())));

-- reviews: everyone reads, signed-in users write their own, admins moderate
create policy "shop reviews read" on public.shop_reviews for select using (true);
create policy "shop reviews insert" on public.shop_reviews for insert with check (user_id = auth.uid());
create policy "shop reviews update" on public.shop_reviews for update using (user_id = auth.uid());
create policy "shop reviews delete" on public.shop_reviews for delete using (user_id = auth.uid() or public.is_admin());

create policy "item reviews read" on public.item_reviews for select using (true);
create policy "item reviews insert" on public.item_reviews for insert with check (user_id = auth.uid());
create policy "item reviews update" on public.item_reviews for update using (user_id = auth.uid());
create policy "item reviews delete" on public.item_reviews for delete using (user_id = auth.uid() or public.is_admin());

-- ---------- Functions called by the app ----------

-- Place an order. Prices come from the database, never from the browser.
-- p_items: [{"menu_item_id": "...", "quantity": 2}, ...]; p_pickup: 'HH:MM' Bangkok time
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

-- Change an order's status. Shop owner/admin move it forward; the customer may cancel while pending.
create or replace function public.set_order_status(p_order_id uuid, p_status public.order_status) returns void
language plpgsql security definer set search_path = public as $$
declare v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id;
  if not found then raise exception 'Order not found'; end if;
  if public.owns_shop(v_order.shop_id) or public.is_admin() then
    update public.orders set status = p_status, updated_at = now() where id = p_order_id;
  elsif v_order.user_id = auth.uid() and p_status = 'cancelled' and v_order.status = 'pending' then
    update public.orders set status = 'cancelled', updated_at = now() where id = p_order_id;
  else
    raise exception 'Not allowed';
  end if;
end; $$;

-- Admin: change someone's role
create or replace function public.admin_set_role(p_user_id uuid, p_role public.user_role) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  update public.profiles set role = p_role where id = p_user_id;
end; $$;

-- Admin: give a shop to an owner (by email). Makes that person a shop account.
create or replace function public.admin_assign_owner(p_shop_id uuid, p_email text) returns void
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  if coalesce(trim(p_email), '') = '' then
    update public.shops set owner_id = null where id = p_shop_id;
    return;
  end if;
  select id into v_user from public.profiles where lower(email) = lower(trim(p_email));
  if v_user is null then raise exception 'No account with that email. Ask them to sign up first.'; end if;
  update public.profiles set role = 'shop' where id = v_user and role = 'user';
  update public.shops set owner_id = v_user where id = p_shop_id;
end; $$;

revoke execute on function public.place_order, public.set_order_status, public.admin_set_role, public.admin_assign_owner from public, anon;
grant execute on function public.place_order, public.set_order_status, public.admin_set_role, public.admin_assign_owner to authenticated;

-- ---------- API access (needed on projects where new tables are not exposed automatically) ----------
grant usage on schema public to anon, authenticated;
grant select on public.shops, public.menu_items, public.shop_reviews, public.item_reviews, public.shop_ratings, public.item_ratings to anon, authenticated;
grant select, insert, update, delete on public.shops, public.menu_items, public.shop_reviews, public.item_reviews to authenticated;
grant select on public.profiles, public.orders, public.order_items to authenticated;
grant update (full_name, phone, dorm) on public.profiles to authenticated;
