-- KBU-Canteen: let students post reviews anonymously. Run once in Supabase SQL Editor.
alter table public.shop_reviews add column if not exists is_anonymous boolean not null default false;
alter table public.item_reviews add column if not exists is_anonymous boolean not null default false;
notify pgrst, 'reload schema';
