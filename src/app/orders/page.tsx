import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AutoRefresh } from "@/components/AutoRefresh";
import { OrderCard } from "@/components/OrderCard";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const profile = await requireRole(["user", "admin"], "/orders");
  const { new: newId } = await searchParams;
  const supabase = await createClient();
  await supabase.rpc("expire_unpaid_orders");
  const { data } = await supabase
    .from("orders")
    .select("*, order_items(*), shops(name_en, name_th, emoji, promptpay_id)")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(30);
  const orders = (data ?? []) as Order[];
  const active = orders.filter((o) => !["completed", "cancelled"].includes(o.status));
  const past = orders.filter((o) => ["completed", "cancelled"].includes(o.status));

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <AutoRefresh seconds={8} />
      <h1 className="text-2xl font-extrabold">My orders</h1>
      {newId && (
        <p className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-200" role="status">
          ✅ Order created! Pay with PromptPay below. The shop confirms your payment, then starts cooking. This page updates by itself.
        </p>
      )}
      {orders.length === 0 && (
        <p className="card p-6 text-stone-600">No orders yet. <Link href="/" className="font-semibold text-brand-600 underline">Find something to eat</Link></p>
      )}
      {active.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-bold">In progress</h2>
          {active.map((o) => <OrderCard key={o.id} order={o} view="customer" highlight={o.id === newId} />)}
        </section>
      )}
      {past.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-bold text-stone-600">Past orders</h2>
          {past.map((o) => <OrderCard key={o.id} order={o} view="customer" />)}
        </section>
      )}
    </div>
  );
}
