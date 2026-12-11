import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { redirectShopOwner } from "@/lib/auth";
import { Stars } from "@/components/Stars";
import { AddToCart } from "@/components/AddToCart";
import { FoodImage } from "@/components/FoodImage";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList } from "@/components/ReviewList";
import { baht } from "@/lib/format";
import type { MenuItem, Rating, Review, Shop } from "@/lib/types";
import { closedLabel, isOpenNow, openDaysText } from "@/lib/hours";

export const dynamic = "force-dynamic";

export default async function ShopPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const profile = await redirectShopOwner();

  const { data: shop } = await supabase.from("shops").select("*").eq("id", id).maybeSingle();
  if (!shop) notFound();
  const s = shop as Shop;

  const [{ data: items }, { data: itemRatings }, { data: shopRating }, { data: reviews }] = await Promise.all([
    supabase.from("menu_items").select("*").eq("shop_id", id).order("category").order("price"),
    supabase.from("item_ratings").select("*"),
    supabase.from("shop_ratings").select("*").eq("shop_id", id).maybeSingle(),
    supabase.from("shop_reviews").select("*").eq("shop_id", id).order("created_at", { ascending: false }),
  ]);

  const ratingBy = new Map<string, Rating>((itemRatings ?? []).map((r: Rating & { menu_item_id: string }) => [r.menu_item_id, r]));
  const menu = (items ?? []) as MenuItem[];
  const groups = new Map<string, MenuItem[]>();
  for (const m of menu) {
    const k = m.category ?? "Menu";
    groups.set(k, [...(groups.get(k) ?? []), m]);
  }
  const reviewList = (reviews ?? []) as Review[];
  const mine = profile ? reviewList.find((r) => r.user_id === profile.id) : null;
  const sr = shopRating as Rating | null;
  const openNow = isOpenNow(s);

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm font-semibold text-stone-600 hover:text-stone-900">← All shops</Link>

      <section className="card flex flex-col gap-4 overflow-hidden p-5 sm:flex-row sm:items-center">
        {s.image_url ? (
          <FoodImage src={s.image_url} emoji={s.emoji} alt={s.name_en} className="h-40 w-full rounded-2xl sm:h-28 sm:w-40" />
        ) : (
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl text-5xl" style={{ backgroundColor: `${s.color}22` }} aria-hidden>
            {s.emoji}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold">{s.name_en}</h1>
          <p className="text-stone-600" lang="th">{s.name_th}</p>
          {s.description && <p className="mt-1 text-sm text-stone-700">{s.description}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <Stars value={sr?.avg_rating} count={sr?.review_count} size="lg" />
            <span className={`badge ${openNow ? "bg-emerald-100 text-emerald-900" : "bg-stone-300 text-stone-800"}`}>
              {openNow ? "● Open" : `🔒 ${closedLabel(s)}`}
            </span>
            <span className="badge bg-stone-100 text-stone-700">📅 {openDaysText(s.open_days)}</span>
            {s.open_time && s.close_time && <span className="badge bg-stone-100 text-stone-700">🕒 {s.open_time}–{s.close_time}</span>}
            {s.delivery_available ? (
              <span className="badge bg-sky-100 text-sky-900">🛵 Free dorm delivery</span>
            ) : (
              <span className="badge bg-stone-100 text-stone-600">No delivery · dine in or take away</span>
            )}
            {s.location && <span className="badge bg-stone-100 text-stone-700">📍 {s.location}</span>}
          </div>
        </div>
      </section>

      {!openNow && (
        <p className="rounded-xl bg-stone-200 p-3 text-sm font-semibold text-stone-800" role="status">🔒 This shop is {closedLabel(s).toLowerCase()} ({openDaysText(s.open_days)}). Ordering is turned off.</p>
      )}

      <section className={`space-y-5 ${openNow ? "" : "opacity-60 grayscale"}`}>
        <h2 className="text-lg font-bold">Menu</h2>
        {menu.length === 0 && <p className="text-sm text-stone-500">No menu items yet.</p>}
        {[...groups.entries()].map(([cat, list]) => (
          <div key={cat}>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-stone-500">{cat}</h3>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((m) => {
                const r = ratingBy.get(m.id);
                return (
                  <li key={m.id} className={`card flex items-center gap-3 p-3 ${m.is_available ? "" : "opacity-60"}`}>
                    <Link href={`/items/${m.id}`} prefetch className="flex min-w-0 flex-1 items-center gap-3">
                      <FoodImage src={m.image_url} emoji={m.emoji} alt={m.name_en} className="h-16 w-16 rounded-xl text-3xl" />
                      <span className="min-w-0">
                        <span className="block font-semibold leading-snug" lang="th">{m.name_th}</span>
                        <span className="block text-sm leading-snug text-stone-600">{m.name_en}</span>
                        <span className="mt-1 flex items-center gap-2">
                          <span className="font-bold text-brand-700">{baht(m.price)}</span>
                          <Stars value={r?.avg_rating} count={r?.review_count} />
                        </span>
                      </span>
                    </Link>
                    <AddToCart
                      shop={{ id: s.id, name: s.name_en }}
                      item={{ id: m.id, name_th: m.name_th, name_en: m.name_en, emoji: m.emoji, image_url: m.image_url, price: Number(m.price) }}
                      disabled={!m.is_available || !openNow}
                      disabledLabel={!m.is_available ? "Sold out" : "Closed"}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Reviews of this shop</h2>
        {profile ? (
          <ReviewForm target="shop" targetId={s.id} path={`/shops/${s.id}`} existing={mine} />
        ) : (
          <p className="text-sm text-stone-600">
            <Link href={`/login?next=/shops/${s.id}`} className="font-semibold text-brand-600 underline">Sign in</Link> to rate this shop.
          </p>
        )}
        <ReviewList reviews={reviewList} />
      </section>
    </div>
  );
}
