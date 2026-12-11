"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="relative rounded-xl px-2.5 py-2 text-sm font-semibold hover:bg-white/15 sm:px-3" aria-label={`Cart, ${count} items`}>
      🛒 <span className="hidden sm:inline">Cart</span>
      {count > 0 && (
        <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-kbu-amber px-1 text-[11px] font-bold text-kbu-charcoal">
          {count}
        </span>
      )}
    </Link>
  );
}
