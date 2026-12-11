import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { toggleShopFlag } from "@/app/actions";
import { AutoRefresh } from "@/components/AutoRefresh";
import { NewOrderAlert } from "@/components/NewOrderAlert";
import { OrderCard } from "@/components/OrderCard";
import { Stars } from "@/components/Stars";
import { Switch } from "@/components/Switch";
import { FoodImage } from "@/components/FoodImage";
import { baht } from "@/lib/format";
import type { Order, Rating, Shop } from "@/lib/types";
import { isOpenToday, openDaysText } from "@/lib/hours";

export const dynamic = "force-dynamic";

export default async function ShopDashboard() {
  const profile = await requireRole(["shop", "admin"], "/shop");
  const supabase = await createClient();
  const { data: shopRow } = await supabase.from("shops").select("*").eq("owner_id", profile.id).limit(1).maybeSingle();

  if (!shopRow) {
    return (
      <div className="card mx-auto max-w-md space-y-2 p-6 text-center">
        <p className="text-4xl" aria-hidden>🏪</p>
        <h1 className="text-xl font-bold">No shop linked yet</h1>
        <p className="text-sm text-stone-600">Ask a KBU admin to link a shop to <b>{profile.email}</b>.</p>
      </div>
    );
  }
  const shop = shopRow as Shop;

  await supabase.rpc("expire_unpaid_orders"); // cancels orders left unpaid for 15+ minutes
  const startOfDay = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" }) + "T00:00:00+07:00").toISOString();
  const [{ data: orders }, { data: rating }] = await Promise.all([
    supabase.from("orders").select("*, order_items(*)").eq("shop_id", shop.id).gte("created_at", startOfDay).order("created_at", { ascending: true }),
    supabase.from("shop_ratings").select("*").eq("shop_id", shop.id).maybeSingle(),
  ]);
  const list = (orders ?? []) as Order[];
  const incoming = list.filter((o) => o.status === "pending");
  const inProgress = list.filter((o) => ["accepted", "preparing", "ready"].includes(o.status));
  const done = list.filter((o) => o.status === "completed");
  const revenue = list.filter((o) => o.payment_status === "paid" && o.status !== "cancelled").reduce((n, o) => n + Number(o.total), 0);
  const r = rating as Rating | null;

  return (
    <div className="space-y-6">
      <AutoRefresh seconds={5} />
      <NewOrderAlert pending={incoming.length + list.filter((o) => o.payment_status === "claimed").length} />
      <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <FoodImage src={shop.image_url} emoji={shop.emoji} alt={shop.name_en} className="h-16 w-16 rounded-2xl text-4xl" />
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold">{shop.name_en}</h1>
          <p className="text-stone-600" lang="th">{shop.name_th}</p>
          <Link href="/shop/reviews" className="hover:underline"><Stars value={r?.avg_rating} count={r?.review_count} /></Link>
        </div>
        <div className="flex flex-wrap gap-2">

          <Link href="/shop/reviews" className="btn-secondary">⭐ Reviews</Link>
          <Link href="/shop/menu" className="btn-secondary">Menu & shop info</Link>
        </div>
      </section>

      {!isOpenToday(shop) && (
        <p className="rounded-xl bg-stone-200 p-3 text-sm font-semibold text-stone-800" role="status">
          🔒 Today is not one of your open days ({openDaysText(shop.open_days)}). Students see your shop as closed.
        </p>
      )}
      {!shop.promptpay_id && (
        <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800 ring-1 ring-red-200" role="alert">
          ⚠️ Your shop is closed until you add a PromptPay number (customers pay you by QR). Add it in <Link href="/shop/menu" className="underline">Menu &amp; shop info</Link>, then switch the shop open.
        </p>
      )}

      <section className="card flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
        <div>
          <Switch checked={shop.is_open} label="Shop open" onText="Shop is open" offText="Shop is closed" action={toggleShopFlag} fields={{ field: "is_open" }} locked={!shop.promptpay_id} hint="Add your PromptPay number first" />
          {!shop.promptpay_id && <p className="text-xs font-semibold text-red-700">Add your PromptPay number to open the shop.</p>}
        </div>
        <Switch checked={shop.delivery_available} label="Free dorm delivery" onText="🛵 Free dorm delivery on" offText="🛵 Dorm delivery off" action={toggleShopFlag} fields={{ field: "delivery_available" }} />
      </section>

      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card p-3"><p className="text-2xl font-extrabold">{incoming.length}</p><p className="text-xs text-stone-600">New</p></div>
        <div className="card p-3"><p className="text-2xl font-extrabold">{inProgress.length}</p><p className="text-xs text-stone-600">In progress</p></div>
        <div className="card p-3"><p className="text-2xl font-extrabold">{baht(revenue)}</p><p className="text-xs text-stone-600">Paid today · {done.length} done</p></div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">🔔 New orders</h2>
        {incoming.length === 0 ? <p className="text-sm text-stone-500">No new orders. This page refreshes by itself.</p> : incoming.map((o) => <OrderCard key={o.id} order={o} view="shop" />)}
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-bold">🍳 In progress</h2>
        {inProgress.length === 0 ? <p className="text-sm text-stone-500">Nothing cooking.</p> : inProgress.map((o) => <OrderCard key={o.id} order={o} view="shop" />)}
      </section>
      {done.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-stone-600">Completed today</h2>
          {done.slice().reverse().map((o) => <OrderCard key={o.id} order={o} view="shop" />)}
        </section>
      )}
    </div>
  );
}
