"use client";

import { useActionState } from "react";
import { assignOwner, createShop, type ActionResult } from "@/app/actions";

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`} role="status">{state.message}</p>;
}

export function CreateShopForm() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(createShop, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="c-th">Shop name (Thai)</label>
        <input id="c-th" name="name_th" required className="input" lang="th" />
      </div>
      <div>
        <label className="label" htmlFor="c-en">Shop name (English)</label>
        <input id="c-en" name="name_en" required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="c-emoji">Picture</label>
        <select id="c-emoji" name="emoji" className="input text-xl">
          {["🍜", "🍛", "🍗", "🍳", "🧋", "☕", "🥗", "🍱", "🍰", "🥘"].map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="c-loc">Location</label>
        <input id="c-loc" name="location" className="input" placeholder="Canteen A, Stall 3" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-owner">Owner email (optional; they must sign up first)</label>
        <input id="c-owner" name="owner_email" type="email" className="input" />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn-primary" disabled={pending}>{pending ? "Creating…" : "Create shop"}</button>
        <Result state={state} />
      </div>
    </form>
  );
}

export function AssignOwnerForm({ shopId, current }: { shopId: string; current: string }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(assignOwner, null);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="shop_id" value={shopId} />
      <div className="min-w-56 flex-1">
        <label className="label" htmlFor={`o-${shopId}`}>Owner email (leave empty to remove)</label>
        <input id={`o-${shopId}`} name="email" type="email" defaultValue={current} className="input" />
      </div>
      <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save owner"}</button>
      <Result state={state} />
    </form>
  );
}
