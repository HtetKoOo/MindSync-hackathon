-- KBU-Canteen: a shop can only be open when it has a PromptPay number. Run once in Supabase SQL Editor.

create or replace function public.protect_shop_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and not public.is_admin() then
    new.owner_id := old.owner_id;
    new.is_active := old.is_active;
  end if;
  -- No PromptPay number = customers cannot pay = shop stays closed
  if coalesce(trim(new.promptpay_id), '') = '' then
    new.is_open := false;
  end if;
  return new;
end; $$;

drop trigger if exists shops_protect on public.shops;
create trigger shops_protect before insert or update on public.shops
  for each row execute function public.protect_shop_columns();

-- When admin links a new owner, the shop starts closed until the owner adds PromptPay and opens it
create or replace function public.admin_assign_owner(p_shop_id uuid, p_email text) returns void
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  if coalesce(trim(p_email), '') = '' then
    update public.shops set owner_id = null, is_open = false where id = p_shop_id;
    return;
  end if;
  select id into v_user from public.profiles where lower(email) = lower(trim(p_email));
  if v_user is null then raise exception 'No account with that email. Ask them to sign up first.'; end if;
  update public.profiles set role = 'shop' where id = v_user and role = 'user';
  update public.shops set owner_id = v_user, is_open = false
    where id = p_shop_id and owner_id is distinct from v_user;
end; $$;

-- Close existing shops that have no PromptPay yet
update public.shops set is_open = false where coalesce(trim(promptpay_id), '') = '';
