import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { baht, dateTimeBkk } from "@/lib/format";
import { ProfileForm } from "./ProfileForm";

export const dynamic = "force-dynamic";

const ROLE_LABEL = { user: "Student / staff", shop: "Shop owner", admin: "Admin" } as const;

type ReviewRow = { id: string; rating: number; comment: string | null; created_at: string };

export default async function ProfilePage() {
  const profile = await requireRole(["user", "shop", "admin"], "/profile");
  const supabase = await createClient();
  const [{ data: orders }, { data: shopReviews }, { data: itemReviews }] = await Promise.all([
    supabase.from("orders").select("total, status, payment_status").eq("user_id", profile.id),
    supabase.from("shop_reviews").select("id, rating, comment, created_at, shops(id, name_en)").eq("user_id", profile.id).order("created_at", { ascending: false }),
    supabase.from("item_reviews").select("id, rating, comment, created_at, menu_items(id, name_en)").eq("user_id", profile.id).order("created_at", { ascending: false }),
  ]);
  const all = orders ?? [];
  const completed = all.filter((o) => o.status === "completed").length;
  const spent = all.filter((o) => o.payment_status === "paid" && o.status !== "cancelled").reduce((n, o) => n + Number(o.total), 0);
  const reviews = [
    ...((shopReviews ?? []) as unknown as (ReviewRow & { shops: { id: string; name_en: string } | null })[]).map((r) => ({ ...r, about: r.shops?.name_en ?? "Shop", href: r.shops ? `/shops/${r.shops.id}` : "/" })),
    ...((itemReviews ?? []) as unknown as (ReviewRow & { menu_items: { id: string; name_en: string } | null })[]).map((r) => ({ ...r, about: r.menu_items?.name_en ?? "Dish", href: r.menu_items ? `/items/${r.menu_items.id}` : "/" })),
  ].sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="card flex items-center gap-4 p-5">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand-100 text-2xl font-extrabold text-brand-700" aria-hidden>
          {(profile.full_name ?? profile.email ?? "?").trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold">{profile.full_name}</h1>
          <p className="truncate text-sm text-stone-600">{profile.email}</p>
          <span className="badge mt-1 bg-stone-100 text-stone-700">{ROLE_LABEL[profile.role]}</span>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card p-3"><p className="text-2xl font-extrabold">{all.length}</p><p className="text-xs text-stone-600">Orders</p></div>
        <div className="card p-3"><p className="text-2xl font-extrabold">{completed}</p><p className="text-xs text-stone-600">Completed</p></div>
        <div className="card p-3"><p className="text-2xl font-extrabold">{baht(spent)}</p><p className="text-xs text-stone-600">Spent</p></div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">My details</h2>
        <p className="text-sm text-stone-600">Your phone and dorm are filled in automatically when you order.</p>
        <ProfileForm profile={{ full_name: profile.full_name ?? "", phone: profile.phone ?? "", dorm: profile.dorm ?? "" }} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">My reviews ({reviews.length})</h2>
          <Link href="/orders" className="text-sm font-semibold text-brand-600 underline">My orders →</Link>
        </div>
        {reviews.length === 0 ? (
          <p className="text-sm text-stone-500">You have not reviewed anything yet.</p>
        ) : (
          <ul className="space-y-2">
            {reviews.map((r) => (
              <li key={r.id} className="card p-3">
                <Link href={r.href} className="font-semibold hover:underline">{r.about}</Link>{" "}
                <span className="text-amber-500" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}<span className="text-stone-300">{"★".repeat(5 - r.rating)}</span></span>
                {r.comment && <p className="text-sm text-stone-700">{r.comment}</p>}
                <p className="text-xs text-stone-500">{dateTimeBkk(r.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
