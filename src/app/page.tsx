import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Stars } from "@/components/Stars";
import { baht } from "@/lib/format";
import type { Rating, Shop } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const [{ data: shops, error: shopsError }, { data: ratings }, { data: prices }] = await Promise.all([
    supabase.from("shops").select("*").eq("is_active", true).order("is_open", { ascending: false }).order("name_en"),
    supabase.from("shop_ratings").select("*"),
    supabase.from("menu_items").select("shop_id, price"),
  ]);

  const ratingBy = new Map<string, Rating>((ratings ?? []).map((r: Rating & { shop_id: string }) => [r.shop_id, r]));
  const range = new Map<string, { min: number; max: number }>();
  for (const p of prices ?? []) {
    const cur = range.get(p.shop_id);
    const v = Number(p.price);
    range.set(p.shop_id, cur ? { min: Math.min(cur.min, v), max: Math.max(cur.max, v) } : { min: v, max: v });
  }
  const list = (shops ?? []) as Shop[];
  const openCount = list.filter((s) => s.is_open).length;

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

      <section>
        <h2 className="mb-3 text-lg font-bold">Canteen shops</h2>
        {shopsError && (
          <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200" role="alert">
            Could not load shops: {shopsError.message}
          </p>
        )}
        {list.length === 0 ? (
          <p className="card p-6 text-stone-600">No shops yet. An admin can add shops from the Admin page.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {list.map((s) => {
              const r = ratingBy.get(s.id);
              const pr = range.get(s.id);
              return (
                <li key={s.id}>
                  <Link href={`/shops/${s.id}`} className={`card flex gap-4 p-4 transition hover:shadow-md ${s.is_open ? "" : "opacity-70"}`}>
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-4xl" style={{ backgroundColor: `${s.color}22` }} aria-hidden>
                      {s.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-bold">{s.name_en}</span>
                      <span className="block truncate text-sm text-stone-600" lang="th">{s.name_th}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-2">
                        <Stars value={r?.avg_rating} count={r?.review_count} />
                        {pr && <span className="text-sm text-stone-600">{baht(pr.min)}–{baht(pr.max)}</span>}
                      </span>
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        <span className={`badge ${s.is_open ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}>
                          {s.is_open ? "● Open" : "Closed"}
                        </span>
                        {s.delivery_available && <span className="badge bg-sky-100 text-sky-900">🛵 Dorm delivery</span>}
                        {s.location && <span className="badge bg-stone-100 text-stone-700">📍 {s.location}</span>}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
