import { setOrderStatus } from "@/app/actions";
import { baht, dateTimeBkk, NEXT_STATUS, ORDER_TYPE_LABEL, STATUS_LABEL, timeBkk } from "@/lib/format";
import type { Order } from "@/lib/types";
import { SubmitButton } from "./SubmitButton";

const STEPS = ["pending", "accepted", "preparing", "ready", "completed"] as const;
const NEXT_LABEL: Record<string, string> = {
  accepted: "Accept order",
  preparing: "Start cooking",
  ready: "Mark ready",
  completed: "Picked up / delivered",
};

export function OrderCard({ order: o, view, highlight }: { order: Order; view: "customer" | "shop"; highlight?: boolean }) {
  const st = STATUS_LABEL[o.status];
  const type = ORDER_TYPE_LABEL[o.type];
  const next = NEXT_STATUS[o.status];
  const stepIndex = STEPS.indexOf(o.status as (typeof STEPS)[number]);

  return (
    <article className={`card space-y-3 p-4 ${highlight ? "ring-2 ring-brand-500" : ""}`}>
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-stone-500">Order #{o.order_no} · {dateTimeBkk(o.created_at)}</p>
          {view === "customer" && o.shops && (
            <p className="text-base font-bold">{o.shops.emoji} {o.shops.name_en}</p>
          )}
          {view === "shop" && (
            <p className="text-base font-bold">{o.customer_name ?? "Customer"}{o.customer_phone ? ` · ${o.customer_phone}` : ""}</p>
          )}
        </div>
        <span className={`badge ${st.className}`}>{st.label}</span>
      </header>

      {o.status !== "cancelled" && stepIndex >= 0 && (
        <ol className="flex gap-1" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <li key={s} className={`h-1.5 flex-1 rounded-full ${i <= stepIndex ? "bg-brand-500" : "bg-stone-200"}`} aria-label={STATUS_LABEL[s].label} />
          ))}
        </ol>
      )}

      <div className="flex flex-wrap gap-2 text-sm">
        <span className="badge bg-stone-100 text-stone-800">{type.icon} {type.label}</span>
        <span className="badge bg-stone-100 text-stone-800">🕒 {timeBkk(o.pickup_time)}</span>
        {o.dorm_address && <span className="badge bg-sky-100 text-sky-900">🏠 {o.dorm_address}</span>}
      </div>

      <ul className="space-y-1 text-sm">
        {o.order_items?.map((it) => (
          <li key={it.id} className="flex justify-between gap-2">
            <span>
              <span className="font-semibold">{it.quantity}×</span> {it.emoji} <span lang="th">{it.name_th}</span>
              <span className="text-stone-500"> · {it.name_en}</span>
            </span>
            <span>{baht(it.price * it.quantity)}</span>
          </li>
        ))}
      </ul>
      {o.note && <p className="rounded-lg bg-amber-50 p-2 text-sm text-amber-900">📝 {o.note}</p>}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
        <span className="font-extrabold">
          Total {baht(o.total)}
          {Number(o.delivery_fee) > 0 && <span className="text-xs font-normal text-stone-500"> (incl. {baht(o.delivery_fee)} delivery)</span>}
        </span>
        <span className="flex gap-2">
          {view === "shop" && next && (
            <form action={setOrderStatus}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="status" value={next} />
              <SubmitButton pendingText="Updating…">{NEXT_LABEL[next]}</SubmitButton>
            </form>
          )}
          {((view === "shop" && ["pending", "accepted"].includes(o.status)) || (view === "customer" && o.status === "pending")) && (
            <form action={setOrderStatus}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="status" value="cancelled" />
              <SubmitButton className="btn-danger" pendingText="Cancelling…">{view === "shop" ? "Reject" : "Cancel"}</SubmitButton>
            </form>
          )}
        </span>
      </footer>
    </article>
  );
}
