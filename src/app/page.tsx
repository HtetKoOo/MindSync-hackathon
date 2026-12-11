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
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#d9481a] via-brand-500 to-[#f5a623] p-6 text-white shadow-lg shadow-brand-500/20 sm:p-8">
        <div className="pointer-events-none absolute -right-6 -top-6 select-none text-[9rem] leading-none opacity-20 sm:text-[12rem]" aria-hidden>🍜</div>
        <div className="pointer-events-none absolute bottom-2 right-24 hidden select-none text-6xl opacity-25 sm:block" aria-hidden>🧋</div>
        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider ring-1 ring-white/30">
            Life at KBU · โรงอาหาร
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight !text-white sm:text-4xl">What do you want to eat today?</h1>
          <p className="mt-2 text-sm opacity-95 sm:text-base">
            Order before class ends. Your food is ready when you arrive, or delivered free to your dorm.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold sm:text-sm">
            <span className="rounded-full bg-white px-3 py-1.5 text-brand-700 shadow-sm">● {openCount} of {list.length} shops open now</span>
            <span className="rounded-full bg-white/20 px-3 py-1.5 ring-1 ring-white/30">🛵 Free dorm delivery</span>
            <span className="rounded-full bg-white/20 px-3 py-1.5 ring-1 ring-white/30">💳 PromptPay</span>
            <span className="rounded-full bg-white/20 px-3 py-1.5 ring-1 ring-white/30">🇹🇭 ไทย / English menus</span>
          </div>
        </div>
      </section>

      <section aria-label="How it works" className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {[
          ["🔎", "Pick a dish", "Thai + English menu"],
          ["⏰", "Choose a time", "Order 30 min ahead"],
          ["💳", "Pay by PromptPay", "Scan the QR"],
          ["🍽️", "Eat or get delivery", "Dine in · take away · dorm"],
        ].map(([icon, title, sub], i) => (
          <div key={title} className="card flex items-center gap-3 p-3">
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-xl" aria-hidden>
              {icon}
              <span className="absolute -left-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-[10px] font-bold text-white">{i + 1}</span>
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-sm font-bold">{title}</span>
              <span className="block truncate text-xs text-stone-500">{sub}</span>
            </span>
          </div>
        ))}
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
