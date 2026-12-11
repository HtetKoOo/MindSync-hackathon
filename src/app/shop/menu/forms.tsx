"use client";

import { useActionState } from "react";
import { saveMenuItem, updateShop, type ActionResult } from "@/app/actions";
import type { MenuItem, Shop } from "@/lib/types";
import { DAY_SHORT } from "@/lib/hours";
import { ImageUpload } from "@/components/ImageUpload";

const FOOD_EMOJI = ["🍛", "🍚", "🍜", "🍝", "🍗", "🍳", "🥚", "🌶️", "🍤", "🥩", "🥘", "🥣", "🍱", "🥗", "🫓", "🧋", "☕", "🍋", "🥭", "🍰"];

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`} role="status">{state.message}</p>;
}

export function MenuItemForm({ item }: { item?: MenuItem }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(saveMenuItem, null);
  const k = item?.id ?? "new";
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="sm:col-span-2">
        <span className="label">Food photo</span>
        <ImageUpload name="image_url" defaultUrl={item?.image_url} emoji={item?.emoji ?? "🍛"} id={`img-${k}`} />
      </div>
      <div>
        <label className="label" htmlFor={`th-${k}`}>Name (Thai)</label>
        <input id={`th-${k}`} name="name_th" defaultValue={item?.name_th} required className="input" lang="th" />
      </div>
      <div>
        <label className="label" htmlFor={`en-${k}`}>Name (English)</label>
        <input id={`en-${k}`} name="name_en" defaultValue={item?.name_en} required className="input" />
      </div>
      <div>
        <label className="label" htmlFor={`price-${k}`}>Price (฿)</label>
        <input id={`price-${k}`} name="price" type="number" min={0} step="1" defaultValue={item?.price} required className="input" />
      </div>
      <div>
        <label className="label" htmlFor={`cat-${k}`}>Category</label>
        <input id={`cat-${k}`} name="category" defaultValue={item?.category ?? ""} className="input" placeholder="Rice, Noodles, Drink…" />
      </div>
      <div>
        <label className="label" htmlFor={`emoji-${k}`}>Icon (shown when there is no photo)</label>
        <select id={`emoji-${k}`} name="emoji" defaultValue={item?.emoji ?? "🍛"} className="input text-xl">
          {FOOD_EMOJI.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`desc-${k}`}>Description</label>
        <input id={`desc-${k}`} name="description" defaultValue={item?.description ?? ""} className="input" />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : item ? "Save changes" : "Add item"}</button>
        <Result state={state} />
      </div>
    </form>
  );
}

export function ShopInfoForm({ shop }: { shop: Shop }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(updateShop, null);
  return (
    <form action={action} className="card grid gap-3 p-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <span className="label">Shop photo</span>
        <ImageUpload name="image_url" defaultUrl={shop.image_url} emoji={shop.emoji} id="shop-img" />
      </div>
      <div>
        <label className="label" htmlFor="s-th">Shop name (Thai)</label>
        <input id="s-th" name="name_th" defaultValue={shop.name_th} required className="input" lang="th" />
      </div>
      <div>
        <label className="label" htmlFor="s-en">Shop name (English)</label>
        <input id="s-en" name="name_en" defaultValue={shop.name_en} required className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="s-desc">Description</label>
        <input id="s-desc" name="description" defaultValue={shop.description ?? ""} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="s-emoji">Shop icon (shown when there is no photo)</label>
        <select id="s-emoji" name="emoji" defaultValue={shop.emoji} className="input text-xl">
          {["🍜", "🍛", "🍗", "🍳", "🧋", "☕", "🥗", "🍱", "🍰", "🥘"].map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="s-loc">Location</label>
        <input id="s-loc" name="location" defaultValue={shop.location ?? ""} className="input" placeholder="Canteen A, Stall 3" />
      </div>
      <div>
        <label className="label" htmlFor="s-phone">Phone</label>
        <input id="s-phone" name="phone" type="tel" defaultValue={shop.phone ?? ""} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="s-pp">PromptPay number (phone or citizen ID) *</label>
        <input id="s-pp" name="promptpay_id" inputMode="numeric" defaultValue={shop.promptpay_id ?? ""} className="input" placeholder="08x-xxx-xxxx" />
        <p className="mt-1 text-xs text-stone-500">Customers pay you by scanning a PromptPay QR made from this number. Required to receive orders.</p>
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="label">Open days</legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <label key={d} className="flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ring-1 ring-stone-300 has-[:checked]:bg-brand-50 has-[:checked]:ring-2 has-[:checked]:ring-brand-500">
              <input type="checkbox" name="open_days" value={d} defaultChecked={(shop.open_days ?? [0, 1, 2, 3, 4, 5, 6]).includes(d)} className="accent-brand-500" />
              {DAY_SHORT[d]}
            </label>
          ))}
        </div>
        <p className="mt-1 text-xs text-stone-500">On other days your shop shows as closed and cannot receive orders. Dorm delivery is always free for students.</p>
      </fieldset>
      <div>
        <label className="label" htmlFor="s-open">Opens</label>
        <input id="s-open" name="open_time" type="time" defaultValue={shop.open_time ?? ""} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="s-close">Closes</label>
        <input id="s-close" name="close_time" type="time" defaultValue={shop.close_time ?? ""} className="input" />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save shop info"}</button>
        <Result state={state} />
      </div>
    </form>
  );
}
