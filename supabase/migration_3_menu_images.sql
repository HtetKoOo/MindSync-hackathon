-- KBU-Canteen: food photos uploaded by shop owners. Run once in Supabase SQL Editor.

alter table public.menu_items add column if not exists image_url text;

-- Public bucket for menu photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Anyone can view; signed-in users upload only into their own folder (<user id>/...)
create policy "menu images read" on storage.objects for select
  using (bucket_id = 'menu-images');
create policy "menu images upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'menu-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "menu images update" on storage.objects for update to authenticated
  using (bucket_id = 'menu-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "menu images delete" on storage.objects for delete to authenticated
  using (bucket_id = 'menu-images' and (storage.foldername(name))[1] = auth.uid()::text);

notify pgrst, 'reload schema';
