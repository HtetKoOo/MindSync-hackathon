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
import { isOpenNow } from "@/lib/hours";

export const dynamic = "force-dynamic";

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const profile = await redirectShopOwner();

  const { data: item } = await supabase.from("menu_items").select("*, shops(*)").eq("id", id).maybeSingle();
  if (!item) notFound();
  const m = item as MenuItem & { shops: Shop };
  const s = m.shops;

  const [{ data: rating }, { data: reviews }] = await Promise.all([
    supabase.from("item_ratings").select("*").eq("menu_item_id", id).maybeSingle(),
    supabase.from("item_reviews").select("*").eq("menu_item_id", id).order("created_at", { ascending: false }),
  ]);
  const r = rating as Rating | null;
  const reviewList = (reviews ?? []) as Review[];
  const mine = profile ? reviewList.find((x) => x.user_id === profile.id) : null;

  return (
    <div className="space-y-6">
      <Link href={`/shops/${s.id}`} className="text-sm font-semibold text-stone-600 hover:text-stone-900">← {s.name_en}</Link>

      <section className="card overflow-hidden">
        {m.image_url ? (
          <FoodImage src={m.image_url} emoji={m.emoji} alt={m.name_en} className="h-56 w-full sm:h-72" />
        ) : (
          <div className="grid h-44 place-items-center text-8xl" style={{ backgroundColor: `${s.color}22` }} aria-hidden>{m.emoji}</div>
        )}
        <div className="space-y-2 p-5">
          <h1 className="text-2xl font-extrabold" lang="th">{m.name_th}</h1>
          <p className="text-lg text-stone-700">{m.name_en}</p>
          {m.description && <p className="text-sm text-stone-600">{m.description}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xl font-extrabold text-brand-700">{baht(m.price)}</span>
            <Stars value={r?.avg_rating} count={r?.review_count} size="lg" />
            {!m.is_available && <span className="badge bg-red-100 text-red-900">Sold out today</span>}
          </div>
          <div className="pt-2">
            <AddToCart
              shop={{ id: s.id, name: s.name_en }}
              item={{ id: m.id, name_th: m.name_th, name_en: m.name_en, emoji: m.emoji, image_url: m.image_url, price: Number(m.price) }}
              disabled={!m.is_available || !isOpenNow(s)}
              disabledLabel={!m.is_available ? "Sold out" : "Shop closed"}
            />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Reviews of this dish</h2>
        {profile ? (
          <ReviewForm target="item" targetId={m.id} path={`/items/${m.id}`} existing={mine} />
        ) : (
          <p className="text-sm text-stone-600">
            <Link href={`/login?next=/items/${m.id}`} className="font-semibold text-brand-600 underline">Sign in</Link> to rate this dish.
          </p>
        )}
        <ReviewList reviews={reviewList} />
      </section>
    </div>
  );
}
