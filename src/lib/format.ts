import type { OrderStatus, OrderType } from "@/lib/types";

export const baht = (n: number | string) => `฿${Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const ORDER_TYPE_LABEL: Record<OrderType, { label: string; icon: string }> = {
  dine_in: { label: "Dine in", icon: "🍽️" },
  takeaway: { label: "Take away", icon: "🥡" },
  delivery: { label: "Dorm delivery (free)", icon: "🛵" },
};

export const STATUS_LABEL: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "Waiting for shop to accept", className: "bg-amber-100 text-amber-900" },
  accepted: { label: "Accepted", className: "bg-sky-100 text-sky-900" },
  preparing: { label: "Cooking", className: "bg-orange-100 text-orange-900" },
  ready: { label: "Ready", className: "bg-emerald-100 text-emerald-900" },
  completed: { label: "Completed", className: "bg-stone-200 text-stone-800" },
  cancelled: { label: "Cancelled", className: "bg-red-100 text-red-900" },
};

export const PAYMENT_LABEL = {
  unpaid: { label: "Not paid", className: "bg-red-100 text-red-900" },
  claimed: { label: "Paid? Checking", className: "bg-sky-100 text-sky-900" },
  paid: { label: "✓ Paid", className: "bg-emerald-100 text-emerald-900" },
} as const;

export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "accepted",
  accepted: "preparing",
  preparing: "ready",
  ready: "completed",
};

export function timeBkk(iso: string | null) {
  if (!iso) return "As soon as possible";
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok" });
}

export function dateTimeBkk(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok",
  });
}
