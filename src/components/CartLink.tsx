"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { icons } from "./Icons";

export function CartLink() {
  const { count } = useCart();
  const active = usePathname() === "/cart";
  return (
    <Link
      href="/cart"
      aria-label={`Cart, ${count} items`}
      aria-current={active ? "page" : undefined}
      className={`relative flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-semibold ring-1 transition sm:px-3.5 ${
        active ? "bg-white text-brand-700 ring-white shadow-sm" : "bg-white/15 text-white ring-white/35 hover:bg-white/25"
      }`}
    >
      {icons.cart}
      <span className="hidden sm:inline">Cart</span>
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-kbu-amber px-1 text-[11px] font-extrabold text-kbu-charcoal ring-2 ring-white">
          {count}
        </span>
      )}
    </Link>
  );
}
