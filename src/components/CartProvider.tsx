"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type CartLine = {
  id: string;
  name_th: string;
  name_en: string;
  emoji: string;
  image_url?: string | null;
  price: number;
  quantity: number;
};

export type Cart = { shopId: string | null; shopName: string | null; lines: CartLine[] };

type CartContextValue = {
  cart: Cart;
  count: number;
  add: (shop: { id: string; name: string }, item: Omit<CartLine, "quantity">) => boolean;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
};

const EMPTY: Cart = { shopId: null, shopName: null, lines: [] };
const KEY = "kbu-canteen-cart";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>(EMPTY);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setCart(JSON.parse(saved));
    } catch {}
  }, []);

  const save = useCallback((next: Cart) => {
    setCart(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const add: CartContextValue["add"] = (shop, item) => {
    let base = cart;
    if (cart.shopId && cart.shopId !== shop.id && cart.lines.length > 0) {
      const ok = window.confirm(`Your cart has items from ${cart.shopName}. Start a new cart for ${shop.name}?`);
      if (!ok) return false;
      base = EMPTY;
    }
    const existing = base.lines.find((l) => l.id === item.id);
    const lines = existing
      ? base.lines.map((l) => (l.id === item.id ? { ...l, quantity: Math.min(l.quantity + 1, 20) } : l))
      : [...base.lines, { ...item, quantity: 1 }];
    save({ shopId: shop.id, shopName: shop.name, lines });
    return true;
  };

  const setQuantity = (id: string, quantity: number) => {
    const lines = cart.lines
      .map((l) => (l.id === id ? { ...l, quantity: Math.min(quantity, 20) } : l))
      .filter((l) => l.quantity > 0);
    save(lines.length ? { ...cart, lines } : EMPTY);
  };

  const clear = () => save(EMPTY);
  const count = cart.lines.reduce((n, l) => n + l.quantity, 0);

  return <CartContext.Provider value={{ cart, count, add, setQuantity, clear }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}
