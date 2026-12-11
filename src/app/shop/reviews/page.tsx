import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ReviewList } from "@/components/ReviewList";
import { Stars } from "@/components/Stars";
import { FoodImage } from "@/components/FoodImage";
import type { MenuItem, Rating, Review, Shop } from "@/lib/types";

export const dynamic = "force-dynamic";

type ItemReview = Review & { menu_item_id: string };

export default async function ShopReviewsPage() {
  const profile = await requireRole(["shop", "admin"], "/shop/reviews");
  const supabase = await createClient();
  const { data: shopRow } = await supabase.from("shops").select("*").eq("owner_id", profile.id).limit(1).maybeSingle();
  if (!shopRow) return <p className="card p-6">No shop linked to your account yet.</p>;
  const shop = shopRow as Shop;

  const { data: itemsData } = await supabase.from("menu_items").select("*").eq("shop_id", shop.id).order("name_en");
  const items = (itemsData ?? []) as MenuItem[];
  const ids = items.map((m) => m.id);

  const [{ data: shopReviews }, { data: shopRating }, { data: itemReviews }, { data: itemRatings }] = await Promise.all([
    supabase.from("shop_reviews").select("*").eq("shop_id", shop.id).order("created_at", { ascending: false }),
    supabase.from("shop_ratings").select("*").eq("shop_id", shop.id).maybeSingle(),
    ids.length ? supabase.from("item_reviews").select("*").in("menu_item_id", ids).order("created_at", { ascending: false }) : Promise.resolve({ data: [] }),
    ids.length ? supabase.from("item_ratings").select("*").in("menu_item_id", ids) : Promise.resolve({ data: [] }),
  ]);

  const sr = shopRating as Rating | null;
  const ratingBy = new Map<string, Rating>(((itemRatings ?? []) as (Rating & { menu_item_id: string })[]).map((r) => [r.menu_item_id, r]));
  const reviewsBy = new Map<string, ItemReview[]>();
  for (const r of (itemReviews ?? []) as ItemReview[]) reviewsBy.set(r.menu_item_id, [...(reviewsBy.get(r.menu_item_id) ?? []), r]);
  const ranked = [...items].sort((a, b) => (ratingBy.get(b.id)?.review_count ?? 0) - (ratingBy.get(a.id)?.review_count ?? 0));

  return (
    <div className="space-y-6">
      <Link href="/shop" className="text-sm font-semibold text-stone-600 hover:text-stone-900">← Orders</Link>
      <h1 className="text-2xl font-extrabold">Reviews</h1>

      <section className="card flex flex-wrap items-center gap-4 p-5">
        <span className="text-5xl" aria-hidden>{shop.emoji}</span>
        <div>
          <p className="font-bold">{shop.name_en}</p>
          <Stars value={sr?.avg_rating} count={sr?.review_count} size="lg" />
          <p className="text-sm text-stone-600">{sr?.review_count ?? 0} shop reviews · {(itemReviews ?? []).length} dish reviews</p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Dishes</h2>
        <ul className="space-y-2">
          {ranked.map((m) => {
            const r = ratingBy.get(m.id);
            const list = reviewsBy.get(m.id) ?? [];
            return (
              <li key={m.id} className="card p-3">
                <details>
                  <summary className="flex cursor-pointer list-none items-center gap-3">
                    <FoodImage src={m.image_url} emoji={m.emoji} alt={m.name_en} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold" lang="th">{m.name_th}</span>
                      <span className="block text-sm text-stone-600">{m.name_en}</span>
                    </span>
                    <Stars value={r?.avg_rating} count={r?.review_count} />
                    <span className="text-sm font-semibold text-brand-600">{list.length ? "Show" : ""}</span>
                  </summary>
                  {list.length > 0 && <div className="mt-3"><ReviewList reviews={list} /></div>}
                </details>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">About the shop</h2>
        <ReviewList reviews={(shopReviews ?? []) as Review[]} />
      </section>
    </div>
  );
}
