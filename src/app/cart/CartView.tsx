"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useCart } from "@/components/CartProvider";
import { createClient } from "@/lib/supabase/client";
import { placeOrder } from "@/app/actions";
import { baht, ORDER_TYPE_LABEL } from "@/lib/format";
import type { OrderType, Shop } from "@/lib/types";
import { closedLabel, isOpenNow } from "@/lib/hours";
import { FoodImage } from "@/components/FoodImage";
import { BackLink } from "@/components/BackLink";

function bangkokNowMinutes() {
  const parts = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Bangkok" }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}
const toMin = (t: string | null, fallback: number) => {
  if (!t) return fallback;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
};
const fmt = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export function CartView({ signedIn, defaults }: { signedIn: boolean; defaults: { dorm: string; phone: string } }) {
  const { cart, setQuantity, clear } = useCart();
  const router = useRouter();
  const [shop, setShop] = useState<Shop | null>(null);
  const [type, setType] = useState<OrderType>("dine_in");
  const [pickup, setPickup] = useState("");
  const [dorm, setDorm] = useState(defaults.dorm);
  const [phone, setPhone] = useState(defaults.phone);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!cart.shopId) return;
    createClient().from("shops").select("*").eq("id", cart.shopId).maybeSingle().then(({ data }) => setShop(data as Shop | null));
  }, [cart.shopId]);

  const slots = useMemo(() => {
    const now = bangkokNowMinutes();
    const start = Math.ceil((now + 15) / 15) * 15;
    const end = toMin(shop?.close_time ?? null, 18 * 60);
    const out: string[] = [];
    for (let t = start; t <= end && out.length < 40; t += 15) out.push(fmt(t));
    return out;
  }, [shop?.close_time]);

  const subtotal = cart.lines.reduce((n, l) => n + l.price * l.quantity, 0);
  const fee = 0;
  const openNow = shop ? isOpenNow(shop) : true;

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-md space-y-4 pt-10 text-center">
        <p className="text-6xl" aria-hidden>🛒</p>
        <h1 className="text-xl font-bold">Your cart is empty</h1>
        <Link href="/" className="btn-primary">Browse shops</Link>
      </div>
    );
  }

  const types: OrderType[] = shop?.delivery_available ? ["dine_in", "takeaway", "delivery"] : ["dine_in", "takeaway"];

  function submit() {
    setError("");
    if (type === "delivery" && !dorm.trim()) return setError("Please enter your dorm building and room.");
    startTransition(async () => {
      const res = await placeOrder({
        shopId: cart.shopId!,
        type,
        pickup,
        dorm,
        phone,
        note,
        items: cart.lines.map((l) => ({ menu_item_id: l.id, quantity: l.quantity })),
      });
      if (!res.ok) return setError(res.message);
      clear();
      router.push(`/orders?new=${res.id}`);
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink href={`/shops/${cart.shopId}`} label={`Back to ${cart.shopName}`} />
      <h1 className="text-2xl font-extrabold">Your order</h1>
      <p className="text-sm text-stone-600">
        From <Link href={`/shops/${cart.shopId}`} className="font-semibold underline">{cart.shopName}</Link>
      </p>

      <ul className="card divide-y divide-stone-100">
        {cart.lines.map((l) => (
          <li key={l.id} className="flex items-center gap-3 p-3">
            <FoodImage src={l.image_url} emoji={l.emoji} alt={l.name_en} className="h-12 w-12 rounded-lg text-2xl" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold" lang="th">{l.name_th}</span>
              <span className="block text-sm text-stone-600">{l.name_en} · {baht(l.price)}</span>
            </span>
            <span className="flex items-center gap-2">
              <button className="btn-secondary !h-9 !w-9 !p-0" onClick={() => setQuantity(l.id, l.quantity - 1)} aria-label={`Remove one ${l.name_en}`}>−</button>
              <span className="w-6 text-center font-bold" aria-live="polite">{l.quantity}</span>
              <button className="btn-secondary !h-9 !w-9 !p-0" onClick={() => setQuantity(l.id, l.quantity + 1)} aria-label={`Add one ${l.name_en}`}>+</button>
            </span>
          </li>
        ))}
      </ul>

      <fieldset className="card space-y-3 p-4">
        <legend className="sr-only">How do you want it?</legend>
        <p className="font-semibold">How do you want it?</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {types.map((t) => (
            <label
              key={t}
              className={`flex cursor-pointer items-center gap-2 rounded-xl p-3 ring-1 transition ${type === t ? "bg-brand-50 ring-2 ring-brand-500" : "ring-stone-300 hover:bg-stone-50"}`}
            >
              <input type="radio" name="type" value={t} checked={type === t} onChange={() => setType(t)} className="sr-only" />
              <span className="text-xl" aria-hidden>{ORDER_TYPE_LABEL[t].icon}</span>
              <span className="text-sm font-semibold">{ORDER_TYPE_LABEL[t].label}</span>
            </label>
          ))}
        </div>
        {shop && !shop.delivery_available && <p className="text-xs text-stone-500">This shop does not deliver to dorms.</p>}

        <div>
          <label className="label" htmlFor="pickup">{type === "delivery" ? "Deliver at" : "Ready at"}</label>
          <select id="pickup" className="input" value={pickup} onChange={(e) => setPickup(e.target.value)}>
            <option value="">As soon as possible</option>
            {slots.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <p className="mt-1 text-xs text-stone-500">Tip: order 30 minutes before class ends so your food is waiting for you.</p>
        </div>

        {type === "delivery" && (
          <div>
            <label className="label" htmlFor="dorm">Dorm building and room</label>
            <input id="dorm" className="input" value={dorm} onChange={(e) => setDorm(e.target.value)} placeholder="e.g. Dorm B, room 512" required />
          </div>
        )}
        <div>
          <label className="label" htmlFor="phone">Phone (so the shop can reach you)</label>
          <input id="phone" type="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08x-xxx-xxxx" />
        </div>
        <div>
          <label className="label" htmlFor="note">Note for the shop</label>
          <input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. not spicy, no vegetables" maxLength={200} />
        </div>
      </fieldset>

      <div className="card space-y-1 p-4 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{baht(subtotal)}</span></div>
        {type === "delivery" && <div className="flex justify-between"><span>Dorm delivery</span><span className="font-semibold text-emerald-700">Free</span></div>}
        <div className="flex justify-between pt-1 text-lg font-extrabold"><span>Total</span><span>{baht(subtotal + fee)}</span></div>
        <p className="pt-1 text-xs text-stone-500">💳 Next step: pay by PromptPay QR. The shop confirms your payment, then starts cooking.</p>
      </div>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200" role="alert">{error}</p>}
      {shop && !shop.promptpay_id && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">This shop has not set up PromptPay yet, so it cannot take orders.</p>}
      {shop && !openNow && <p className="rounded-xl bg-stone-200 p-3 text-sm font-semibold text-stone-800">🔒 This shop is {closedLabel(shop).toLowerCase()}. You cannot order from it.</p>}

      {signedIn ? (
        <button className="btn-primary w-full !py-3.5 !text-base" onClick={submit} disabled={pending || (shop ? !openNow || !shop.promptpay_id : false)}>
          {pending ? "Placing order…" : `Place order & pay · ${baht(subtotal + fee)}`}
        </button>
      ) : (
        <Link href="/login?next=/cart" className="btn-primary w-full !py-3.5 !text-base">Sign in to place your order</Link>
      )}
    </div>
  );
}
