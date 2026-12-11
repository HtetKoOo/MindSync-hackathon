"use client";

// One-tap demo logins for judges. Fills the sign-in form above.
const ACCOUNTS = [
  { role: "🎓 Student", email: "demo.student@test.com", password: "student123", hint: "Browse, order, pay by QR, review" },
  { role: "🏪 Shop owner", email: "shop@test.com", password: "pwforshop1", hint: "Confirm payment, cook, menu, photos" },
];

function fill(email: string, password: string) {
  const set = (id: string, value: string) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (!el) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  set("email", email);
  set("password", password);
  document.getElementById("password")?.focus();
}

export function DemoAccounts() {
  return (
    <section className="card space-y-2 p-4" aria-label="Demo accounts">
      <p className="text-sm font-bold">Try the demo</p>
      <p className="text-xs text-stone-600">Tap an account to fill the form, then press Sign in. Open both in two browsers to see orders update live.</p>
      <div className="grid gap-2">
        {ACCOUNTS.map((a) => (
          <button
            key={a.email}
            type="button"
            onClick={() => fill(a.email, a.password)}
            className="flex items-center justify-between gap-3 rounded-xl bg-brand-50 px-3 py-2.5 text-left ring-1 ring-brand-100 transition hover:ring-brand-500"
          >
            <span>
              <span className="block text-sm font-bold">{a.role}</span>
              <span className="block text-xs text-stone-600">{a.hint}</span>
            </span>
            <span className="text-right font-mono text-[11px] text-stone-700">{a.email}<br />{a.password}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
