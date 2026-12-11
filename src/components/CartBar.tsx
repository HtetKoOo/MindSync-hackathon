"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { baht } from "@/lib/format";

// Sticky "View cart" bar at the bottom, like food apps. Hidden on the cart and dashboard pages.
export function CartBar() {
  const { cart, count } = useCart();
  const path = usePathname();
  if (count === 0 || path === "/cart" || path.startsWith("/shop") && !path.startsWith("/shops") || path.startsWith("/admin") || path.startsWith("/login") || path.startsWith("/signup")) return null;
  const total = cart.lines.reduce((n, l) => n + l.price * l.quantity, 0);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <Link
        href="/cart"
        className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-brand-500 px-5 py-3.5 text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600"
      >
        <span className="grid h-7 min-w-7 place-items-center rounded-full bg-white/25 px-2 text-sm font-bold">{count}</span>
        <span className="flex-1 truncate font-semibold">View cart · {cart.shopName}</span>
        <span className="font-extrabold">{baht(total)}</span>
      </Link>
    </div>
  );
}
