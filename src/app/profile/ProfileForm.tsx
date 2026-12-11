"use client";

import { useActionState } from "react";
import { updateProfile, type ActionResult } from "@/app/actions";

export function ProfileForm({ profile }: { profile: { full_name: string; phone: string; dorm: string } }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(updateProfile, null);
  return (
    <form action={action} className="card grid gap-3 p-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="p-name">Full name</label>
        <input id="p-name" name="full_name" defaultValue={profile.full_name} required autoComplete="name" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="p-phone">Phone</label>
        <input id="p-phone" name="phone" type="tel" defaultValue={profile.phone} autoComplete="tel" className="input" placeholder="08x-xxx-xxxx" />
      </div>
      <div>
        <label className="label" htmlFor="p-dorm">Dorm building and room</label>
        <input id="p-dorm" name="dorm" defaultValue={profile.dorm} className="input" placeholder="e.g. Building E, E888" />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
        {state && <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`} role="status">{state.message}</p>}
      </div>
    </form>
  );
}
