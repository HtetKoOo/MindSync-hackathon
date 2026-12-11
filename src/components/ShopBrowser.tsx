"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Stars } from "./Stars";
import { baht } from "@/lib/format";
import type { Shop } from "@/lib/types";

export type ShopCard = Shop & {
  avg_rating: number | null;
  review_count: number;
  min_price: number | null;
  max_price: number | null;
  dishes: { name_th: string; name_en: string }[];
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
        .filter(({ s, visible }) => visible && (!openOnly || s.is_open) && (!deliveryOnly || s.delivery_available) && (budget === null || (s.min_price ?? Infinity) <= budget)),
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
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map(({ s, matches }) => (
            <li key={s.id}>
              <Link href={`/shops/${s.id}`} className={`card flex gap-4 p-4 transition hover:shadow-md ${s.is_open ? "" : "opacity-70"}`}>
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-4xl" style={{ backgroundColor: `${s.color}22` }} aria-hidden>
                  {s.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-bold">{s.name_en}</span>
                  <span className="block truncate text-sm text-stone-600" lang="th">{s.name_th}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-2">
                    <Stars value={s.avg_rating} count={s.review_count} />
                    {s.min_price !== null && <span className="text-sm text-stone-600">{baht(s.min_price)}–{baht(s.max_price ?? s.min_price)}</span>}
                  </span>
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    <span className={`badge ${s.is_open ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}>{s.is_open ? "● Open" : "Closed"}</span>
                    {s.delivery_available && <span className="badge bg-sky-100 text-sky-900">🛵 Dorm delivery</span>}
                    {s.location && <span className="badge bg-stone-100 text-stone-700">📍 {s.location}</span>}
                  </span>
                  {matches.length > 0 && (
                    <span className="mt-2 block truncate text-xs text-brand-700">
                      Has: {matches.slice(0, 3).map((d) => d.name_en).join(", ")}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
