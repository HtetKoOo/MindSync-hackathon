# KBU-Canteen

**KBU Hackathon 2026 · Theme: Life at KBU · Team MindSync**

KBU students have short breaks between classes. By the time class ends, popular dishes are sold out and the queues are long. Menus are mostly in Thai, so international students often can't tell what a dish is. KBU-Canteen lets students, teachers and staff:

- browse canteen shops and menus, with every dish named in **Thai and English**
- **pre-order** about 30 minutes before class ends, then **dine in**, **take away**, or get it **delivered to their dorm** when the shop offers delivery
- **rate and review** shops and individual dishes

Shop owners get a simple dashboard. They accept orders, move them through *accepted → cooking → ready → completed*, mark dishes sold out, open or close the shop, and turn dorm delivery on or off. Admins add shops, link owner accounts, change account roles and remove inappropriate reviews.

## Roles

| Role | Can do |
|---|---|
| **User** (student/staff) | Browse, order (dine in / take away / dorm delivery), track orders, review shops and dishes |
| **Shop** | Manage their shop's menu, sold-out status, open/closed, delivery on/off and fee; handle incoming orders |
| **Admin** | Add and hide shops, assign shop owners, change roles, moderate reviews |

## Tech stack

- **Next.js 15** (App Router, Server Components, Server Actions) + **TypeScript**
- **Tailwind CSS 4**, mobile-first
- **Supabase**: Postgres, Auth (email/password), Row Level Security
- All order prices are calculated in the database (`place_order` function), never trusted from the browser
- Row Level Security on every table: users only see their own orders, shop owners only their shop's orders

## Run locally

1. Create a Supabase project. Under **Authentication → Providers → Email**, turn **Confirm email** off for the demo.
2. In Supabase **SQL Editor**, run `supabase/schema.sql`, then `supabase/seed.sql` (demo shops and menus).
3. Copy `.env.example` to `.env.local` and fill in the Project URL and anon key.
4. Run:
   ```bash
   pnpm install
   pnpm dev
   ```
   Open http://localhost:3000. Phones on the same Wi-Fi can open `http://<your-laptop-ip>:3000`.
5. Create accounts on the Sign up page. To make yourself admin, run this in the SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
   Then, on the Admin page, enter a shop owner's email under **Change owner** to link them to a shop.

## Prototype limitations (honest list)

- Payment happens at the shop or on delivery. No online payment yet.
- Pictures are emoji placeholders. Real dish photos come next.
- Demo shop and menu data are sample data, not KBU's real canteen list.
- Order updates refresh every few seconds (polling), not push notifications.

## Next steps

KBU single sign-on, PromptPay QR payment, real photos uploaded by shops, push notifications when food is ready, filters for halal, vegetarian, spicy level and budget, and a "show to vendor" Thai order card for international students.
