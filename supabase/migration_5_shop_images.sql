-- KBU-Canteen: shop photo set by the shop owner. Run once in Supabase SQL Editor.
alter table public.shops add column if not exists image_url text;
notify pgrst, 'reload schema';
