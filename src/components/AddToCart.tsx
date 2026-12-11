"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

type Props = {
  shop: { id: string; name: string };
  item: { id: string; name_th: string; name_en: string; emoji: string; image_url?: string | null; price: number };
  disabled?: boolean;
  disabledLabel?: string;
};

export function AddToCart({ shop, item, disabled, disabledLabel = "Sold out" }: Props) {
  const { add, cart } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = cart.lines.find((l) => l.id === item.id)?.quantity ?? 0;

  if (disabled) {
    return <span className="badge bg-stone-100 text-stone-500">{disabledLabel}</span>;
  }

  return (
    <button
      type="button"
      className="btn-primary !px-3 !py-2"
      onClick={() => {
        if (add(shop, item)) {
          setAdded(true);
          setTimeout(() => setAdded(false), 900);
        }
      }}
      aria-label={`Add ${item.name_en} to cart`}
    >
      {added ? "✓ Added" : inCart ? `+ Add (${inCart})` : "+ Add"}
    </button>
  );
}
