"use client";

import { useOptimistic, useTransition } from "react";

type Props = {
  checked: boolean;
  label: string;
  onText?: string;
  offText?: string;
  action: (fd: FormData) => Promise<void>;
  fields: Record<string, string>; // hidden fields; "value" is added automatically
  tone?: "green" | "brand";
  className?: string;
  locked?: boolean;
  hint?: string;
};

// iOS-style switch with the text on the left. Updates instantly (optimistic) and saves in the background.
export function Switch({ checked, label, onText, offText, action, fields, tone = "green", className = "", locked = false, hint }: Props) {
  const [optimistic, setOptimistic] = useOptimistic(checked);
  const [pending, start] = useTransition();
  const onColor = tone === "green" ? "bg-emerald-500" : "bg-brand-500";

  function toggle() {
    const next = !optimistic;
    start(async () => {
      setOptimistic(next);
      const fd = new FormData();
      Object.entries(fields).forEach(([k, v]) => fd.set(k, v));
      fd.set("value", String(next));
      await action(fd);
    });
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimistic}
      aria-label={label}
      onClick={toggle}
      disabled={pending || locked}
      title={locked ? hint : undefined}
      className={`inline-flex items-center gap-3 rounded-xl py-1 text-sm font-semibold disabled:cursor-not-allowed ${locked ? "opacity-60" : ""} ${className}`}
    >
      <span className={`text-left ${optimistic ? "text-stone-900" : "text-stone-500"}`}>{optimistic ? onText ?? label : offText ?? label}</span>
      <span className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 ${optimistic ? onColor : "bg-stone-300"}`}>
        <span className={`absolute left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${optimistic ? "translate-x-5" : "translate-x-0"}`} />
      </span>
    </button>
  );
}
