-- KBU-Canteen demo: real food photos from Wikimedia Commons (free licences, credited in README).
-- Run in Supabase SQL Editor. Matches the sample menu by English dish name.
-- Images load straight from Wikimedia (800px wide).

create or replace function pg_temp.c(f text) returns text language sql as
$$ select 'https://commons.wikimedia.org/wiki/Special:FilePath/' || f || '?width=800' $$;

-- Dishes
update public.menu_items set image_url = pg_temp.c('Khao_mun_kai_CM.jpg')            where name_en = 'Steamed Chicken Rice';
update public.menu_items set image_url = pg_temp.c('2013_Khao_man_kai_CM.jpg')       where name_en = 'Fried Chicken Rice';
update public.menu_items set image_url = pg_temp.c('2013_Khao_man_kai_Chiang_Mai.jpg') where name_en = 'Mixed Chicken Rice';
update public.menu_items set image_url = pg_temp.c('Khao_mok_kai.JPG')               where name_en = 'Chicken Biryani (Khao Mok Gai)';
update public.menu_items set image_url = pg_temp.c('Matsaman_nuea.jpg')              where name_en = 'Beef Massaman Curry';
update public.menu_items set image_url = pg_temp.c('Thaifriedrice.jpg')              where name_en = 'Chicken Fried Rice';
update public.menu_items set image_url = pg_temp.c('Kraphao_mu_khai_dao.jpg')        where name_en = 'Basil Minced Pork with Fried Egg';
update public.menu_items set image_url = pg_temp.c('Koh_Mak,_Thailand,_Fried_rice_with_seafood,_Thai_fried_rice.jpg') where name_en = 'Shrimp Fried Rice';
update public.menu_items set image_url = pg_temp.c('Phat_Thai_kung_Chang_Khien_street_stall.jpg') where name_en = 'Pad Thai';
update public.menu_items set image_url = pg_temp.c('Khao_phat_kraphao_mu.jpg')       where name_en = 'Garlic Pork with Rice';
update public.menu_items set image_url = pg_temp.c('Kafae_boran_Chiang_Mai.jpg')     where name_en = 'Iced Americano';
update public.menu_items set image_url = pg_temp.c('NCI_iced_tea.jpg')               where name_en in ('Iced Lemon Tea', 'Iced Thai Tea');
update public.menu_items set image_url = pg_temp.c('Thai_noodle_soup,_Khao_Yai,_Thailand.jpg') where name_en in ('Pork Boat Noodles', 'Beef Boat Noodles', 'Noodle-less Soup (Kao Lao)');

-- Shop photos (found through one of their dishes, so renamed shops still match)
update public.shops set image_url = pg_temp.c('2013_Khao_man_kai_Chiang_Mai.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Steamed Chicken Rice' limit 1);
update public.shops set image_url = pg_temp.c('Khao_mok_kai.JPG')
  where id = (select shop_id from public.menu_items where name_en = 'Chicken Biryani (Khao Mok Gai)' limit 1);
update public.shops set image_url = pg_temp.c('Kraphao_mu_khai_dao.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Pad Thai' limit 1);
update public.shops set image_url = pg_temp.c('Kafae_boran_Chiang_Mai.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Iced Americano' limit 1);
update public.shops set image_url = pg_temp.c('Thai_noodle_soup,_Khao_Yai,_Thailand.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Pork Boat Noodles' limit 1);
