import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteMenuItem, toggleItemAvailable } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { baht } from "@/lib/format";
import type { MenuItem, Shop } from "@/lib/types";
import { MenuItemForm, ShopInfoForm } from "./forms";

export const dynamic = "force-dynamic";

export default async function ManageMenu() {
  const profile = await requireRole(["shop", "admin"], "/shop/menu");
  const supabase = await createClient();
  const { data: shopRow } = await supabase.from("shops").select("*").eq("owner_id", profile.id).limit(1).maybeSingle();
  if (!shopRow) return <p className="card p-6">No shop linked to your account yet.</p>;
  const shop = shopRow as Shop;
  const { data } = await supabase.from("menu_items").select("*").eq("shop_id", shop.id).order("category").order("name_en");
  const items = (data ?? []) as MenuItem[];

  return (
    <div className="space-y-6">
      <Link href="/shop" className="text-sm font-semibold text-stone-600 hover:text-stone-900">← Orders</Link>
      <h1 className="text-2xl font-extrabold">Menu & shop info</h1>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Menu ({items.length})</h2>
        <ul className="space-y-2">
          {items.map((m) => (
            <li key={m.id} className="card p-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-3xl" aria-hidden>{m.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold" lang="th">{m.name_th}</span>
                  <span className="block text-sm text-stone-600">{m.name_en} · {baht(m.price)}{m.category ? ` · ${m.category}` : ""}</span>
                </span>
                <form action={toggleItemAvailable}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="value" value={String(!m.is_available)} />
                  <SubmitButton className={m.is_available ? "btn bg-emerald-600 text-white hover:bg-emerald-700" : "btn bg-red-600 text-white hover:bg-red-700"} pendingText="…">
                    {m.is_available ? "Available" : "Sold out"}
                  </SubmitButton>
                </form>
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm font-semibold text-brand-600">Edit</summary>
                <div className="mt-3 space-y-3">
                  <MenuItemForm item={m} />
                  <form action={deleteMenuItem}>
                    <input type="hidden" name="id" value={m.id} />
                    <SubmitButton className="btn-danger" pendingText="Deleting…">Delete this item</SubmitButton>
                  </form>
                </div>
              </details>
            </li>
          ))}
        </ul>
        <details className="card p-4" open={items.length === 0}>
          <summary className="cursor-pointer font-semibold">+ Add a menu item</summary>
          <div className="mt-3"><MenuItemForm /></div>
        </details>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Shop info</h2>
        <ShopInfoForm shop={shop} />
      </section>
    </div>
  );
}
