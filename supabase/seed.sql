-- Demo shops and menus for KBU canteen. Run after schema.sql.
-- Sample data for the prototype; names and prices are illustrative.

with s as (
  insert into public.shops (name_th, name_en, description, emoji, color, location, phone, open_time, close_time, delivery_available, delivery_fee)
  values
    ('ข้าวมันไก่ป้าแดง', 'Auntie Daeng''s Chicken Rice', 'Hainanese chicken rice, steamed or fried, with house sauce.', '🍗', '#F59E0B', 'Canteen A, Stall 1', '081-111-1111', '07:00', '15:00', true, 10),
    ('ครัวมุสลิม', 'Halal Kitchen', 'Halal Thai and Southern dishes. Khao mok and curries.', '🍛', '#10B981', 'Canteen A, Stall 4', '081-222-2222', '08:00', '16:00', true, 15),
    ('ก๋วยเตี๋ยวเรือ', 'Boat Noodles', 'Rich boat noodle soup with pork or beef.', '🍜', '#EF4444', 'Canteen B, Stall 2', '081-333-3333', '09:00', '15:00', false, 0),
    ('ตามสั่ง', 'Made-to-Order', 'Stir-fries cooked to order: basil, garlic, fried rice.', '🍳', '#F97316', 'Canteen B, Stall 5', '081-444-4444', '07:30', '17:00', true, 10),
    ('ชานมไข่มุก', 'Bubble Tea & Coffee', 'Thai tea, coffee, smoothies and bubble tea.', '🧋', '#8B5CF6', 'Kasem Nakara 1F', '081-555-5555', '08:00', '18:00', false, 0)
  returning id, name_en
)
insert into public.menu_items (shop_id, name_th, name_en, description, category, emoji, price)
select s.id, m.name_th, m.name_en, m.description, m.category, m.emoji, m.price
from s join (values
  ('Auntie Daeng''s Chicken Rice', 'ข้าวมันไก่ต้ม', 'Steamed Chicken Rice', 'Poached chicken on garlic rice with ginger-soy sauce.', 'Rice', '🍚', 45),
  ('Auntie Daeng''s Chicken Rice', 'ข้าวมันไก่ทอด', 'Fried Chicken Rice', 'Crispy fried chicken on garlic rice.', 'Rice', '🍗', 50),
  ('Auntie Daeng''s Chicken Rice', 'ข้าวมันไก่ผสม', 'Mixed Chicken Rice', 'Half steamed, half fried.', 'Rice', '🍱', 55),
  ('Auntie Daeng''s Chicken Rice', 'ซุปฟัก', 'Winter Melon Soup', 'Light clear soup.', 'Side', '🥣', 15),

  ('Halal Kitchen', 'ข้าวหมกไก่', 'Chicken Biryani (Khao Mok Gai)', 'Yellow spiced rice with chicken and green sauce.', 'Rice', '🍛', 55),
  ('Halal Kitchen', 'แกงมัสมั่นเนื้อ', 'Beef Massaman Curry', 'Mild curry with potatoes and peanuts, served with rice.', 'Curry', '🥘', 60),
  ('Halal Kitchen', 'ข้าวผัดไก่', 'Chicken Fried Rice', 'Wok-fried rice with egg and chicken.', 'Rice', '🍳', 45),
  ('Halal Kitchen', 'โรตีกล้วย', 'Banana Roti', 'Crispy roti with banana and condensed milk.', 'Dessert', '🫓', 30),

  ('Boat Noodles', 'ก๋วยเตี๋ยวเรือหมู', 'Pork Boat Noodles', 'Dark rich broth with pork and meatballs.', 'Noodles', '🍜', 40),
  ('Boat Noodles', 'ก๋วยเตี๋ยวเรือเนื้อ', 'Beef Boat Noodles', 'Dark rich broth with tender beef.', 'Noodles', '🥩', 50),
  ('Boat Noodles', 'เกาเหลา', 'Noodle-less Soup (Kao Lao)', 'Same broth, no noodles, with rice on the side.', 'Soup', '🥣', 45),
  ('Boat Noodles', 'หมูกรอบ', 'Crispy Pork (side)', 'Extra crispy pork belly.', 'Side', '🥓', 20),

  ('Made-to-Order', 'กะเพราหมูสับไข่ดาว', 'Basil Minced Pork with Fried Egg', 'Spicy holy basil stir-fry, fried egg on top.', 'Rice', '🌶️', 50),
  ('Made-to-Order', 'ข้าวผัดกุ้ง', 'Shrimp Fried Rice', 'Fried rice with shrimp and egg.', 'Rice', '🍤', 60),
  ('Made-to-Order', 'ผัดไทย', 'Pad Thai', 'Stir-fried rice noodles with tofu, egg and peanuts.', 'Noodles', '🍝', 50),
  ('Made-to-Order', 'หมูกระเทียม', 'Garlic Pork with Rice', 'Pork fried with lots of garlic and pepper.', 'Rice', '🧄', 50),
  ('Made-to-Order', 'ไข่เจียว', 'Thai Omelette with Rice', 'Fluffy omelette on rice. Not spicy.', 'Rice', '🥚', 35),

  ('Bubble Tea & Coffee', 'ชาไทยเย็น', 'Iced Thai Tea', 'Sweet Thai tea with milk.', 'Drink', '🧋', 35),
  ('Bubble Tea & Coffee', 'ชานมไข่มุก', 'Bubble Milk Tea', 'Milk tea with chewy tapioca pearls.', 'Drink', '🧋', 45),
  ('Bubble Tea & Coffee', 'อเมริกาโน่เย็น', 'Iced Americano', 'Espresso and water over ice.', 'Drink', '☕', 40),
  ('Bubble Tea & Coffee', 'ชามะนาว', 'Iced Lemon Tea', 'Refreshing lime tea.', 'Drink', '🍋', 30),
  ('Bubble Tea & Coffee', 'สมูทตี้มะม่วง', 'Mango Smoothie', 'Fresh mango blended with ice.', 'Drink', '🥭', 50)
) as m(shop_name, name_th, name_en, description, category, emoji, price) on m.shop_name = s.name_en;
