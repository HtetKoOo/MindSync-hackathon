import { createClient } from "@/lib/supabase/server";
import { redirectShopOwner } from "@/lib/auth";
import { ShopBrowser, type ShopCard } from "@/components/ShopBrowser";
import type { Rating, Shop } from "@/lib/types";
import { closedLabel, isOpenNow, openDaysText } from "@/lib/hours";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await redirectShopOwner();
  const supabase = await createClient();
  const [{ data: shops, error: shopsError }, { data: ratings }, { data: dishes }] = await Promise.all([
    supabase.from("shops").select("*").eq("is_active", true).order("name_en"),
    supabase.from("shop_ratings").select("*"),
    supabase.from("menu_items").select("shop_id, price, name_th, name_en"),
  ]);

  const ratingBy = new Map<string, Rating>((ratings ?? []).map((r: Rating & { shop_id: string }) => [r.shop_id, r]));
  const list = (shops ?? []) as Shop[];
  const cards: ShopCard[] = list.map((s) => {
    const mine = (dishes ?? []).filter((d) => d.shop_id === s.id);
    const prices = mine.map((d) => Number(d.price));
    const r = ratingBy.get(s.id);
    return {
      ...s,
      avg_rating: r?.avg_rating ?? null,
      review_count: r?.review_count ?? 0,
      min_price: prices.length ? Math.min(...prices) : null,
      max_price: prices.length ? Math.max(...prices) : null,
      dishes: mine.map((d) => ({ name_th: d.name_th, name_en: d.name_en })),
      open_now: isOpenNow(s),
      closed_label: closedLabel(s),
      days_text: openDaysText(s.open_days),
    };
  });
  cards.sort((a, b) => Number(b.open_now) - Number(a.open_now));
  const openCount = cards.filter((s) => s.open_now).length;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-brand-500 to-amber-500 p-6 text-white shadow-sm">
        <p className="text-sm font-semibold opacity-90">Life at KBU 🍽️</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">What do you want to eat today?</h1>
        <p className="mt-2 max-w-xl text-sm opacity-95">
          Order 30 minutes before class ends, then dine in, take away, or get it delivered to your dorm. No more sold-out food or long queues.
        </p>
        <p className="mt-4 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
          {openCount} of {list.length} shops open now
        </p>
      </section>

      {shopsError && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200" role="alert">
          Could not load shops: {shopsError.message}
        </p>
      )}

      {list.length === 0 && !shopsError ? (
        <p className="card p-6 text-stone-600">No shops yet. An admin can add shops from the Admin page.</p>
      ) : (
        <ShopBrowser shops={cards} />
      )}
    </div>
  );
}
