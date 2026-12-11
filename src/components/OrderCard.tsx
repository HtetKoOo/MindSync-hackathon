import QRCode from "qrcode";
import { claimPayment, confirmPayment, setOrderStatus } from "@/app/actions";
import { baht, dateTimeBkk, NEXT_STATUS, ORDER_TYPE_LABEL, PAYMENT_LABEL, STATUS_LABEL, timeBkk } from "@/lib/format";
import { maskPromptPay, promptPayPayload } from "@/lib/promptpay";
import type { Order } from "@/lib/types";
import { SubmitButton } from "./SubmitButton";

const STEPS = ["pending", "accepted", "preparing", "ready", "completed"] as const;
const NEXT_LABEL: Record<string, string> = {
  accepted: "Accept order",
  preparing: "Start cooking",
  ready: "Mark ready",
  completed: "Picked up / delivered",
};

function statusFor(o: Order) {
  if (o.status === "pending" && o.payment_status === "unpaid") return { label: "Waiting for payment", className: "bg-red-100 text-red-900" };
  if (o.status === "pending" && o.payment_status === "claimed") return { label: "Checking payment", className: "bg-sky-100 text-sky-900" };
  return STATUS_LABEL[o.status];
}

async function PayPanel({ order: o }: { order: Order }) {
  const ppId = o.shops?.promptpay_id;
  if (!ppId) return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">This shop has no PromptPay set up.</p>;
  const svg = await QRCode.toString(promptPayPayload(ppId, Number(o.total)), { type: "svg", margin: 1, width: 220, errorCorrectionLevel: "M" });

  return (
    <div className="grid gap-4 rounded-2xl bg-[#113566] p-4 text-white sm:grid-cols-[220px_1fr] sm:items-center">
      <div className="mx-auto w-[220px] rounded-xl bg-white p-2">
        <p className="pb-1 text-center text-xs font-extrabold tracking-wide text-[#113566]">THAI QR · PromptPay</p>
        <div className="[&>svg]:h-auto [&>svg]:w-full" role="img" aria-label={`PromptPay QR code for ${baht(o.total)}`} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      <div className="space-y-2">
        <p className="text-sm opacity-90">Pay {o.shops?.name_en} · PromptPay {maskPromptPay(ppId)}</p>
        <p className="text-3xl font-extrabold">{baht(o.total)}</p>
        <ol className="list-decimal space-y-0.5 pl-5 text-sm opacity-95">
          <li>Open your banking app and scan the QR code.</li>
          <li>The amount is already filled in. Confirm the transfer.</li>
          <li>Tap <b>I&apos;ve paid</b>. The shop checks it and starts cooking.</li>
        </ol>
        <p className="text-xs opacity-80">⏱️ Please pay within 15 minutes, or the order is cancelled automatically.</p>
        <form action={claimPayment}>
          <input type="hidden" name="id" value={o.id} />
          <SubmitButton className="btn w-full bg-white !text-base text-[#113566] hover:bg-sky-50 sm:w-auto" pendingText="Sending…">✓ I&apos;ve paid</SubmitButton>
        </form>
      </div>
    </div>
  );
}

export async function OrderCard({ order: o, view, highlight }: { order: Order; view: "customer" | "shop"; highlight?: boolean }) {
  const st = statusFor(o);
  const pay = PAYMENT_LABEL[o.payment_status ?? "unpaid"];
  const type = ORDER_TYPE_LABEL[o.type];
  const next = NEXT_STATUS[o.status];
  const stepIndex = STEPS.indexOf(o.status as (typeof STEPS)[number]);
  const isPaid = o.payment_status === "paid";
  const active = o.status !== "cancelled" && o.status !== "completed";

  return (
    <article className={`card space-y-3 p-4 ${highlight ? "ring-2 ring-brand-500" : ""}`}>
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-stone-500">Order #{o.order_no} · {dateTimeBkk(o.created_at)}</p>
          {view === "customer" && o.shops && <p className="text-base font-bold">{o.shops.emoji} {o.shops.name_en}</p>}
          {view === "shop" && (
            <p className="text-base font-bold">{o.customer_name ?? "Customer"}{o.customer_phone ? ` · ${o.customer_phone}` : ""}</p>
          )}
        </div>
        <span className="flex flex-wrap gap-1.5">
          {o.status !== "cancelled" && <span className={`badge ${pay.className}`}>{pay.label}</span>}
          <span className={`badge ${st.className}`}>{st.label}</span>
        </span>
      </header>

      {o.status !== "cancelled" && stepIndex >= 0 && (
        <ol className="flex gap-1" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <li key={s} className={`h-1.5 flex-1 rounded-full ${i < stepIndex || (i === stepIndex && (s !== "pending" || isPaid)) ? "bg-brand-500" : i === stepIndex ? "bg-brand-500/40" : "bg-stone-200"}`} aria-label={STATUS_LABEL[s].label} />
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

      {/* Payment step */}
      {view === "customer" && o.status === "pending" && o.payment_status === "unpaid" && <PayPanel order={o} />}
      {view === "customer" && o.status === "pending" && o.payment_status === "claimed" && (
        <p className="rounded-xl bg-sky-50 p-3 text-sm text-sky-900 ring-1 ring-sky-200">⏳ Payment sent. Waiting for the shop to confirm it in their bank app.</p>
      )}
      {view === "shop" && o.status === "pending" && o.payment_status === "unpaid" && (
        <p className="rounded-xl bg-stone-100 p-3 text-sm text-stone-700">⏳ Waiting for the customer to pay {baht(o.total)} by PromptPay.</p>
      )}
      {view === "shop" && o.status === "pending" && o.payment_status === "claimed" && (
        <div className="space-y-2 rounded-xl bg-sky-50 p-3 ring-2 ring-sky-400">
          <p className="text-sm font-semibold text-sky-900">💸 Customer says they paid {baht(o.total)}. Check your bank app, then confirm.</p>
          <div className="flex flex-wrap gap-2">
            <form action={confirmPayment}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="received" value="true" />
              <SubmitButton className="btn bg-emerald-600 text-white hover:bg-emerald-700" pendingText="Saving…">✓ Payment received</SubmitButton>
            </form>
            <form action={confirmPayment}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="received" value="false" />
              <SubmitButton className="btn-secondary" pendingText="Saving…">Not received</SubmitButton>
            </form>
          </div>
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
        <span className="font-extrabold">
          Total {baht(o.total)}
          {Number(o.delivery_fee) > 0 && <span className="text-xs font-normal text-stone-500"> (incl. {baht(o.delivery_fee)} delivery)</span>}
        </span>
        <span className="flex gap-2">
          {view === "shop" && next && active && isPaid && (
            <form action={setOrderStatus}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="status" value={next} />
              <SubmitButton pendingText="Updating…">{NEXT_LABEL[next]}</SubmitButton>
            </form>
          )}
          {((view === "shop" && ["pending", "accepted"].includes(o.status)) ||
            (view === "customer" && o.status === "pending" && o.payment_status === "unpaid")) && (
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
