"use client";

import { useActionState } from "react";
import { signUp, type ActionResult } from "@/app/actions";

export function SignupForm() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(signUp, null);
  return (
    <form action={action} className="card space-y-4 p-5">
      <div>
        <label className="label" htmlFor="full_name">Full name</label>
        <input id="full_name" name="full_name" required autoComplete="name" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@ms.kbu.ac.th" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password (6+ characters)</label>
        <input id="password" name="password" type="password" required minLength={6} autoComplete="new-password" className="input" />
      </div>
      {state && <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`} role="alert">{state.message}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Creating…" : "Create account"}</button>
    </form>
  );
}
