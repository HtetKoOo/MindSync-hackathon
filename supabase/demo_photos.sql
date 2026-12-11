-- KBU-Canteen demo data: real food photos from Wikimedia Commons (free licences, credited in README)
-- plus extra dishes and one extra shop. Safe to run more than once. Run in Supabase SQL Editor.

create or replace function pg_temp.c(f text) returns text language sql as
$$ select 'https://commons.wikimedia.org/wiki/Special:FilePath/' || f || '?width=800' $$;

-- 1. Remove test photos uploaded during development (anything stored in our own bucket)
update public.menu_items set image_url = null where image_url like '%/storage/v1/object/public/menu-images/%';
update public.shops      set image_url = null where image_url like '%/storage/v1/object/public/menu-images/%';

-- 2. Extra dishes (added once, to the right shop, found through an existing dish)
insert into public.menu_items (shop_id, name_th, name_en, description, category, emoji, price)
select s.shop_id, v.name_th, v.name_en, v.description, v.category, v.emoji, v.price
from (values
  ('Steamed Chicken Rice', 'ไก่ผัดขิงราดข้าว', 'Ginger Chicken on Rice', 'Chicken stir-fried with fresh ginger and mushrooms.', 'Rice', '🍗', 50),
  ('Chicken Biryani (Khao Mok Gai)', 'ข้าวผัดแกงเขียวหวาน', 'Green Curry Fried Rice', 'Rice fried with green curry paste and chicken.', 'Rice', '🍛', 55),
  ('Chicken Biryani (Khao Mok Gai)', 'ทอดมันปลา', 'Thai Fish Cakes', 'Crispy fish cakes with sweet chilli dip.', 'Side', '🐟', 40),
  ('Pad Thai', 'ผัดซีอิ๊ว', 'Pad See Ew', 'Wide rice noodles stir-fried with soy sauce and egg.', 'Noodles', '🍜', 50),
  ('Pad Thai', 'คะน้าหมูกรอบ', 'Kale with Crispy Pork', 'Chinese kale stir-fried with crispy pork belly.', 'Rice', '🥬', 55),
  ('Pad Thai', 'มาม่าผัดขี้เมา', 'Drunken Mama Noodles', 'Instant noodles stir-fried spicy "drunken" style.', 'Noodles', '🌶️', 45),
  ('Pad Thai', 'ข้าวคลุกกะปิ', 'Shrimp Paste Fried Rice', 'Rice tossed with shrimp paste, sweet pork and green mango.', 'Rice', '🍚', 55),
  ('Iced Americano', 'กาแฟโบราณ', 'Thai Traditional Coffee', 'Strong old-style Thai coffee with condensed milk.', 'Drink', '☕', 35),
  ('Iced Americano', 'เฉาก๊วย', 'Grass Jelly Drink', 'Cool black grass jelly with brown sugar syrup.', 'Drink', '🧊', 30)
) as v(anchor, name_th, name_en, description, category, emoji, price)
join lateral (select shop_id from public.menu_items where name_en = v.anchor limit 1) s on true
where not exists (select 1 from public.menu_items m where m.name_en = v.name_en and m.shop_id = s.shop_id);

-- 3. Extra shop: Isan food (uses the same PromptPay as the chicken rice demo shop so it can take orders)
insert into public.shops (name_th, name_en, description, emoji, color, location, phone, open_time, close_time, delivery_available, promptpay_id, is_open)
select 'ส้มตำอีสาน', 'Isan Corner', 'Papaya salad, grilled chicken and sticky rice from North-East Thailand.', '🥗', '#84CC16',
       'Canteen B, Stall 7', '081-666-6666', '09:00', '16:00', true,
       (select promptpay_id from public.shops where id = (select shop_id from public.menu_items where name_en = 'Steamed Chicken Rice' limit 1)), true
where not exists (select 1 from public.shops where name_en = 'Isan Corner');

insert into public.menu_items (shop_id, name_th, name_en, description, category, emoji, price)
select (select id from public.shops where name_en = 'Isan Corner'), v.* from (values
  ('ส้มตำไทย', 'Papaya Salad (Som Tam)', 'Green papaya salad with peanuts. Choose your spice level in the note.', 'Salad', '🥗', 40),
  ('ไก่ย่าง + ข้าวเหนียว', 'Grilled Chicken & Sticky Rice', 'Isan-style grilled chicken with sticky rice.', 'Rice', '🍗', 60),
  ('ชุดส้มตำไก่ย่าง', 'Som Tam Set', 'Papaya salad, grilled chicken and sticky rice.', 'Set', '🍱', 90)
) as v(name_th, name_en, description, category, emoji, price)
where not exists (select 1 from public.menu_items m join public.shops s on s.id = m.shop_id where s.name_en = 'Isan Corner' and m.name_en = v.name_en);

-- 4. Dish photos
update public.menu_items set image_url = pg_temp.c('Khao_mun_kai_CM.jpg')              where name_en = 'Steamed Chicken Rice';
update public.menu_items set image_url = pg_temp.c('2013_Khao_man_kai_CM.jpg')         where name_en = 'Fried Chicken Rice';
update public.menu_items set image_url = pg_temp.c('2013_Khao_man_kai_Chiang_Mai.jpg') where name_en = 'Mixed Chicken Rice';
update public.menu_items set image_url = pg_temp.c('Kai_phat_khing.jpg')               where name_en = 'Ginger Chicken on Rice';
update public.menu_items set image_url = pg_temp.c('Khao_mok_kai.JPG')                 where name_en = 'Chicken Biryani (Khao Mok Gai)';
update public.menu_items set image_url = pg_temp.c('Matsaman_nuea.jpg')                where name_en = 'Beef Massaman Curry';
update public.menu_items set image_url = pg_temp.c('Thaifriedrice.jpg')                where name_en = 'Chicken Fried Rice';
update public.menu_items set image_url = pg_temp.c('Khao_phat_kaeng_khiao_wan.jpg')    where name_en = 'Green Curry Fried Rice';
update public.menu_items set image_url = pg_temp.c('Thanin_market_tod_man_pla.jpg')    where name_en = 'Thai Fish Cakes';
update public.menu_items set image_url = pg_temp.c('Kraphao_mu_khai_dao.jpg')          where name_en = 'Basil Minced Pork with Fried Egg';
update public.menu_items set image_url = pg_temp.c('Koh_Mak,_Thailand,_Fried_rice_with_seafood,_Thai_fried_rice.jpg') where name_en = 'Shrimp Fried Rice';
update public.menu_items set image_url = pg_temp.c('Phat_Thai_kung_Chang_Khien_street_stall.jpg') where name_en = 'Pad Thai';
update public.menu_items set image_url = pg_temp.c('Khao_phat_kraphao_mu.jpg')         where name_en = 'Garlic Pork with Rice';
update public.menu_items set image_url = pg_temp.c('Pad_see_ew.jpg')                   where name_en = 'Pad See Ew';
update public.menu_items set image_url = pg_temp.c('Phat_khana_mu_krop.jpg')           where name_en = 'Kale with Crispy Pork';
update public.menu_items set image_url = pg_temp.c('Phat_mama.jpg')                    where name_en = 'Drunken Mama Noodles';
update public.menu_items set image_url = pg_temp.c('Khao.kluke.kapi-01.jpg')           where name_en = 'Shrimp Paste Fried Rice';
update public.menu_items set image_url = pg_temp.c('Kafae_boran_Chiang_Mai.jpg')       where name_en in ('Thai Traditional Coffee', 'Iced Americano');
update public.menu_items set image_url = pg_temp.c('Chao_guay_thai_grass_jelly.jpg')   where name_en = 'Grass Jelly Drink';
update public.menu_items set image_url = pg_temp.c('NCI_iced_tea.jpg')                 where name_en in ('Iced Lemon Tea', 'Iced Thai Tea');
update public.menu_items set image_url = pg_temp.c('Thai_noodle_soup,_Khao_Yai,_Thailand.jpg') where name_en in ('Pork Boat Noodles', 'Beef Boat Noodles', 'Noodle-less Soup (Kao Lao)');
update public.menu_items set image_url = pg_temp.c('Somtam_kaiyang_khaoniaow.jpg')     where name_en in ('Papaya Salad (Som Tam)', 'Grilled Chicken & Sticky Rice', 'Som Tam Set');

-- 5. Shop photos
update public.shops set image_url = pg_temp.c('2013_Khao_man_kai_Chiang_Mai.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Steamed Chicken Rice' limit 1);
update public.shops set image_url = pg_temp.c('Massaman_Curry_at_restaurant_Tamarin.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Chicken Biryani (Khao Mok Gai)' limit 1);
update public.shops set image_url = pg_temp.c('Kraphao_mu_khai_dao.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Pad Thai' limit 1);
update public.shops set image_url = pg_temp.c('Kafae_boran_Chiang_Mai.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Iced Americano' limit 1);
update public.shops set image_url = pg_temp.c('Thai_noodle_soup,_Khao_Yai,_Thailand.jpg')
  where id = (select shop_id from public.menu_items where name_en = 'Pork Boat Noodles' limit 1);
update public.shops set image_url = pg_temp.c('Somtam_kaiyang_khaoniaow.jpg') where name_en = 'Isan Corner';
