# KBU-Canteen 🍜

**KBU Hackathon 2026 · Theme: Life at KBU · Team MindSync**

Order from Kasem Bundit University canteen shops before class ends. Pay by PromptPay QR, then dine in, take away, or get free delivery to your dorm.

**Live demo:** https://kbu-canteen.vercel.app

| Demo account | Email | Password | Try |
|---|---|---|---|
| 🎓 Student | demo.student@test.com | student123 | Browse, order, pay by QR, track, review |
| 🏪 Shop owner | shop@test.com | pwforshop1 | Confirm payment, accept and cook orders, menu, photos, reviews |

Tip: open the two accounts in two browsers (or a laptop and a phone) to watch an order move live. The sign-in page has one-tap buttons for these accounts. Admin access is available on request.

## The problem

- Breaks between classes are short. By the time class ends, popular dishes are sold out and the queues are long.
- You can't see which shops are open today, or what they have, before walking to the canteen. Not every shop opens every day.
- Menus are mostly in Thai, so international students often can't tell what a dish is.
- Dorm students have no easy way to get canteen food delivered.
- Shops lose food and money when pre-orders are never picked up.

## What it does

**Students and staff**
- Search shops and dishes in Thai or English. Filter by open now, delivers to dorm, or budget.
- Every dish has its Thai and English name, a photo, a price, a star rating and its sold-out status. Shops that are closed today are greyed out.
- Pre-order with a ready time. Choose **dine in**, **take away**, or **free dorm delivery** (when the shop offers it), and add a note such as "not spicy".
- **Pay by PromptPay**: a real Thai QR code with the exact amount appears, ready to scan in any Thai banking app. Then tap "I've paid".
- Track the order live: waiting for payment → checking payment → accepted → cooking → ready → completed.
- Rate and review shops **and** individual dishes. Reviews can be posted anonymously.
- A profile saves your phone and dorm room, so checkout is quick.

**Shop owners** (they see only their own shop)
- New orders arrive with a sound alert. The owner checks their bank app and taps **Payment received**. Only then can they accept and cook the order.
- Switches for shop open/closed, dorm delivery on/off, and each dish available/sold out.
- Choose open days. Upload photos of the shop and every dish. See reviews and ratings for each dish.
- A shop cannot open until it has a PromptPay number. Orders left unpaid for 15 minutes are cancelled automatically.

**Admin**
- Add or hide shops, link owner accounts, change roles, remove inappropriate reviews.

## Tech stack

- **Next.js 15** (App Router, Server Components, Server Actions), **React 19**, **TypeScript**
- **Tailwind CSS 4**, mobile-first and responsive, in KBU's orange colours
- **Supabase**: PostgreSQL, Auth (email and password), Storage (food photos), Row Level Security
- Deployed on **Vercel**

**Security and correctness**
- Row Level Security on every table: students see only their own orders, and shop owners see only their own shop's orders.
- Prices, totals, opening days and the "paid before accepted" rule are enforced in the database (`place_order`, `set_order_status`), never trusted from the browser.
- The PromptPay QR follows the Thai QR / EMVCo standard, with a CRC16 checksum.
- Photos are resized in the browser before upload, so they upload fast.

## Run it yourself

1. Create a Supabase project. Under **Authentication → Providers → Email**, turn **Confirm email** off for the demo.
2. In the Supabase **SQL Editor**, run these files in this order:
   1. `supabase/schema.sql`
   2. `supabase/migration_payment.sql`
   3. `supabase/seed.sql` (sample shops and menus)
   4. `supabase/migration_2_days_free_delivery.sql`
   5. `supabase/migration_3_menu_images.sql`
   6. `supabase/migration_4_anonymous_reviews.sql`
   7. `supabase/migration_5_shop_images.sql`
   8. `supabase/migration_6_open_requires_promptpay.sql`
   9. `supabase/migration_7_expire_unpaid.sql`
   10. `supabase/demo_photos.sql` (demo photos, extra dishes, one extra shop)
3. Copy `.env.example` to `.env.local` and fill in your project URL and anon key.
4. Install and start:
   ```bash
   pnpm install
   pnpm dev            # development
   pnpm build && pnpm start   # production, faster
   ```
5. Sign up, then make yourself admin in the SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
   On the Admin page, open **Change owner** on a shop and enter a shop owner's email. The owner then adds a PromptPay number and switches the shop open.

## Prototype limitations

- Payment is confirmed by the shop owner checking their bank app. No payment gateway is connected yet.
- Shop and menu data are sample data, not KBU's real canteen list.
- Order status refreshes every few seconds. There are no push notifications yet.
- Anyone signed in can review. Reviews are not yet limited to customers who ordered.
- An anonymous review hides the name on screen, but the database still links it to the account so its author can edit it.

## Next steps

Pilot with 3–5 KBU canteen shops · KBU single sign-on · automatic payment confirmation through a payment gateway · push notification when food is ready · verified-purchase reviews · halal, vegetarian and spice tags · a Thai "show to vendor" order card · in-app chat.

## Photo credits

Demo photos are loaded from [Wikimedia Commons](https://commons.wikimedia.org) under their free licences (CC BY / CC BY-SA) by their respective authors, including Takeaway and Vyacheslav Argenberg. See each file page on Commons for the author and licence: Khao_mun_kai_CM.jpg, 2013_Khao_man_kai_CM.jpg, 2013_Khao_man_kai_Chiang_Mai.jpg, Kai_phat_khing.jpg, Khao_mok_kai.JPG, Matsaman_nuea.jpg, Massaman_Curry_at_restaurant_Tamarin.jpg, Thaifriedrice.jpg, Khao_phat_kaeng_khiao_wan.jpg, Thanin_market_tod_man_pla.jpg, Kraphao_mu_khai_dao.jpg, Koh_Mak,_Thailand,_Fried_rice_with_seafood,_Thai_fried_rice.jpg, Phat_Thai_kung_Chang_Khien_street_stall.jpg, Khao_phat_kraphao_mu.jpg, Pad_see_ew.jpg, Phat_khana_mu_krop.jpg, Phat_mama.jpg, Khao.kluke.kapi-01.jpg, Kafae_boran_Chiang_Mai.jpg, Chao_guay_thai_grass_jelly.jpg, NCI_iced_tea.jpg, Thai_noodle_soup,_Khao_Yai,_Thailand.jpg, Somtam_kaiyang_khaoniaow.jpg.

Built during KBU Hackathon 2026 by Team MindSync: Min Tha Toe Nyi, Phone Myat Han, Htet Ko Oo, Pyae Thet Kyaw, Htay Lin Aung.
