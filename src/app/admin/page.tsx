import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteReview, setRole, toggleShopActive } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { baht, dateTimeBkk } from "@/lib/format";
import type { Profile, Review, Shop } from "@/lib/types";
import { AssignOwnerForm, CreateShopForm } from "./forms";

export const dynamic = "force-dynamic";

type ShopReview = Review & { shops: { name_en: string } | null };
type ItemReview = Review & { menu_items: { name_en: string } | null };

export default async function AdminPage() {
  await requireRole(["admin"], "/admin");
  const supabase = await createClient();
  const startOfDay = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" }) + "T00:00:00+07:00").toISOString();

  const [{ data: shops }, { data: users }, { data: orders }, { data: sReviews }, { data: iReviews }] = await Promise.all([
    supabase.from("shops").select("*").order("name_en"),
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    supabase.from("orders").select("total, status, shop_id").gte("created_at", startOfDay),
    supabase.from("shop_reviews").select("*, shops(name_en)").order("created_at", { ascending: false }).limit(15),
    supabase.from("item_reviews").select("*, menu_items(name_en)").order("created_at", { ascending: false }).limit(15),
  ]);
  const shopList = (shops ?? []) as Shop[];
  const userList = (users ?? []) as Profile[];
  const emailById = new Map(userList.map((u) => [u.id, u.email]));
  const todays = orders ?? [];
  const gmv = todays.filter((o) => o.status !== "cancelled").reduce((n, o) => n + Number(o.total), 0);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold">Admin</h1>

      <section className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <div className="card p-3"><p className="text-2xl font-extrabold">{shopList.length}</p><p className="text-xs text-stone-600">Shops</p></div>
        <div className="card p-3"><p className="text-2xl font-extrabold">{userList.length}</p><p className="text-xs text-stone-600">Accounts</p></div>
        <div className="card p-3"><p className="text-2xl font-extrabold">{todays.length}</p><p className="text-xs text-stone-600">Orders today</p></div>
        <div className="card p-3"><p className="text-2xl font-extrabold">{baht(gmv)}</p><p className="text-xs text-stone-600">Sales today</p></div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Shops</h2>
        <ul className="space-y-2">
          {shopList.map((s) => (
            <li key={s.id} className={`card p-3 ${s.is_active ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-3xl" aria-hidden>{s.emoji}</span>
                <span className="min-w-0 flex-1">
                  <Link href={`/shops/${s.id}`} className="block font-semibold hover:underline">{s.name_en}</Link>
                  <span className="block text-sm text-stone-600">
                    <span lang="th">{s.name_th}</span> · Owner: {s.owner_id ? emailById.get(s.owner_id) ?? "—" : <i>none</i>}
                  </span>
                </span>
                <form action={toggleShopActive}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="value" value={String(!s.is_active)} />
                  <SubmitButton className={s.is_active ? "btn-secondary" : "btn-primary"} pendingText="…">
                    {s.is_active ? "Hide shop" : "Show shop"}
                  </SubmitButton>
                </form>
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm font-semibold text-brand-600">Change owner</summary>
                <div className="mt-2"><AssignOwnerForm shopId={s.id} current={s.owner_id ? emailById.get(s.owner_id) ?? "" : ""} /></div>
              </details>
            </li>
          ))}
        </ul>
        <details className="card p-4">
          <summary className="cursor-pointer font-semibold">+ Add a shop</summary>
          <div className="mt-3"><CreateShopForm /></div>
        </details>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Accounts</h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left text-stone-600">
              <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th></tr>
            </thead>
            <tbody>
              {userList.map((u) => (
                <tr key={u.id} className="border-t border-stone-100">
                  <td className="p-3 font-semibold">{u.full_name}</td>
                  <td className="p-3 text-stone-600">{u.email}</td>
                  <td className="p-3">
                    <form action={setRole} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={u.id} />
                      <label className="sr-only" htmlFor={`role-${u.id}`}>Role for {u.email}</label>
                      <select id={`role-${u.id}`} name="role" defaultValue={u.role} className="input !w-auto !py-1.5">
                        <option value="user">User</option>
                        <option value="shop">Shop</option>
                        <option value="admin">Admin</option>
                      </select>
                      <SubmitButton className="btn-secondary !py-1.5" pendingText="…">Save</SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Latest reviews</h2>
        <ul className="space-y-2">
          {[
            ...((sReviews ?? []) as ShopReview[]).map((r) => ({ ...r, target: "shop" as const, about: r.shops?.name_en ?? "Shop" })),
            ...((iReviews ?? []) as ItemReview[]).map((r) => ({ ...r, target: "item" as const, about: r.menu_items?.name_en ?? "Dish" })),
          ]
            .sort((a, b) => b.created_at.localeCompare(a.created_at))
            .slice(0, 20)
            .map((r) => (
              <li key={r.id} className="card flex flex-wrap items-start gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm"><b>{r.is_anonymous ? "Anonymous" : r.reviewer_name}</b> on <b>{r.about}</b> <span className="text-amber-500">{"★".repeat(r.rating)}</span></p>
                  {r.comment && <p className="text-sm text-stone-700">{r.comment}</p>}
                  <p className="text-xs text-stone-500">{dateTimeBkk(r.created_at)}</p>
                </div>
                <form action={deleteReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="target" value={r.target} />
                  <input type="hidden" name="path" value="/admin" />
                  <SubmitButton className="btn-danger !py-1.5" pendingText="…">Remove</SubmitButton>
                </form>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}
