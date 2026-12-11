"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Stars } from "./Stars";
import { FoodImage } from "./FoodImage";
import { baht } from "@/lib/format";
import type { Shop } from "@/lib/types";

export type ShopCard = Shop & {
  avg_rating: number | null;
  review_count: number;
  min_price: number | null;
  max_price: number | null;
  dishes: { name_th: string; name_en: string }[];
  open_now: boolean;
  closed_label: string;
  days_text: string;
};

export function ShopBrowser({ shops }: { shops: ShopCard[] }) {
  const [q, setQ] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [budget, setBudget] = useState<number | null>(null);

  const query = q.trim().toLowerCase();
  const list = useMemo(
    () =>
      shops
        .map((s) => {
          const matches = query
            ? s.dishes.filter((d) => d.name_en.toLowerCase().includes(query) || d.name_th.includes(q.trim()))
            : [];
          const nameHit = query && (s.name_en.toLowerCase().includes(query) || s.name_th.includes(q.trim()));
          return { s, matches, visible: !query || nameHit || matches.length > 0 };
        })
        .filter(({ s, visible }) => visible && (!openOnly || s.open_now) && (!deliveryOnly || s.delivery_available) && (budget === null || (s.min_price ?? Infinity) <= budget)),
    [shops, query, q, openOnly, deliveryOnly, budget]
  );

  const chip = (on: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition ${on ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-stone-700 ring-stone-300 hover:bg-stone-100"}`;

  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <h2 className="text-lg font-bold">Canteen shops</h2>
        <span className="text-sm text-stone-500">{list.length} shown</span>
      </div>

      <div className="space-y-2">
        <label htmlFor="search" className="sr-only">Search shops or dishes</label>
        <input
          id="search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="🔍 Search a shop or dish, e.g. chicken, ก๋วยเตี๋ยว, tea"
          className="input"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
          <button type="button" aria-pressed={openOnly} className={chip(openOnly)} onClick={() => setOpenOnly(!openOnly)}>● Open now</button>
          <button type="button" aria-pressed={deliveryOnly} className={chip(deliveryOnly)} onClick={() => setDeliveryOnly(!deliveryOnly)}>🛵 Delivers to dorm</button>
          {[40, 50].map((b) => (
            <button key={b} type="button" aria-pressed={budget === b} className={chip(budget === b)} onClick={() => setBudget(budget === b ? null : b)}>
              💰 ≤ {baht(b)}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="card p-6 text-stone-600">No shops match. Try another word or clear the filters.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {list.map(({ s, matches }) => {
            const body = (
              <>
                <span className="relative block h-36 overflow-hidden">
                  {s.image_url ? (
                    <FoodImage src={s.image_url} emoji={s.emoji} alt={s.name_en} className="h-full w-full transition duration-300 group-hover:scale-105" />
                  ) : (
                    <span
                      className="grid h-full w-full place-items-center text-6xl transition duration-300 group-hover:scale-105"
                      style={{ background: `radial-gradient(circle at 30% 20%, ${s.color}55, ${s.color}22 60%, #fff7ed)` }}
                      aria-hidden
                    >
                      <span className="drop-shadow-md">{s.emoji}</span>
                    </span>
                  )}
                  <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className={`badge shadow-sm ${s.open_now ? "bg-emerald-500 text-white" : "bg-stone-700 text-white"}`}>{s.open_now ? "● Open now" : `🔒 ${s.closed_label}`}</span>
                    {s.open_now && s.delivery_available && <span className="badge bg-white/95 text-sky-800 shadow-sm">🛵 Free delivery</span>}
                  </span>
                  {s.min_price !== null && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-stone-800 shadow-sm">
                      {baht(s.min_price)}–{baht(s.max_price ?? s.min_price)}
                    </span>
                  )}
                </span>
                <span className="block space-y-1 p-4">
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block truncate text-base font-extrabold">{s.name_en}</span>
                      <span className="block truncate text-sm text-stone-600" lang="th">{s.name_th}</span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-amber-50 px-2 py-1"><Stars value={s.avg_rating} count={s.review_count} /></span>
                  </span>
                  {s.location && <span className="block truncate text-xs text-stone-500">📍 {s.location}</span>}
                  {!s.open_now && <span className="block text-xs font-semibold text-stone-600">{s.days_text}</span>}
                  {matches.length > 0 && (
                    <span className="block truncate text-xs font-semibold text-brand-700">
                      Has: {matches.slice(0, 3).map((d) => d.name_en).join(", ")}
                    </span>
                  )}
                </span>
              </>
            );
            return (
              <li key={s.id}>
                {s.open_now ? (
                  <Link href={`/shops/${s.id}`} prefetch className="card group block overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10">{body}</Link>
                ) : (
                  <div aria-disabled="true" title={`${s.name_en} is ${s.closed_label.toLowerCase()}`} className="card block cursor-not-allowed overflow-hidden opacity-55 grayscale">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
