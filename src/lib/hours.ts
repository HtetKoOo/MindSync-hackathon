import type { Shop } from "@/lib/types";

export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function todayBkk() {
  const wd = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Bangkok" }).format(new Date());
  return DAY_SHORT.indexOf(wd);
}

export function isOpenToday(shop: Pick<Shop, "open_days">) {
  return (shop.open_days ?? [0, 1, 2, 3, 4, 5, 6]).includes(todayBkk());
}

export function isOpenNow(shop: Pick<Shop, "is_open" | "open_days">) {
  return shop.is_open && isOpenToday(shop);
}

export function closedLabel(shop: Pick<Shop, "is_open" | "open_days">) {
  return isOpenToday(shop) ? "Closed now" : "Closed today";
}

export function openDaysText(days: number[] | null | undefined) {
  const d = [...(days ?? [0, 1, 2, 3, 4, 5, 6])].sort();
  if (d.length === 7) return "Open every day";
  if (d.length === 0) return "No opening days set";
  // Show Mon..Sun order, collapse runs like Mon–Thu
  const order = [1, 2, 3, 4, 5, 6, 0].filter((x) => d.includes(x));
  const parts: string[] = [];
  let start = order[0];
  let prev = order[0];
  const pos = (x: number) => [1, 2, 3, 4, 5, 6, 0].indexOf(x);
  for (let i = 1; i <= order.length; i++) {
    const cur = order[i];
    if (cur !== undefined && pos(cur) === pos(prev) + 1) { prev = cur; continue; }
    parts.push(start === prev ? DAY_SHORT[start] : pos(prev) - pos(start) === 1 ? `${DAY_SHORT[start]}, ${DAY_SHORT[prev]}` : `${DAY_SHORT[start]}–${DAY_SHORT[prev]}`);
    start = cur; prev = cur;
  }
  return `Open ${parts.join(", ")}`;
}
