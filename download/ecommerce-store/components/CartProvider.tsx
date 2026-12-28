"use client";

// =====================================================================
// CART PROVIDER - the customer's shopping cart.
// Lives in the browser (localStorage) so it survives reloads, and is
// shared with the header badge, product pages, cart and checkout.
// =====================================================================

import { createContext, useContext, useEffect, useState } from "react";
import type { CartItem } from "@/lib/db";

type CartContextType = {
  items: CartItem[];
  count: number;
  total: number;
  addItem: (item: CartItem) => void;
  setQty: (productId: number, attrs: Record<string, string>, qty: number) => void;
  removeItem: (productId: number, attrs: Record<string, string>) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "monostore_cart_v1";

function sameItem(a: CartItem, productId: number, attrs: Record<string, string>) {
  return (
    a.productId === productId &&
    JSON.stringify(a.attrs ?? {}) === JSON.stringify(attrs ?? {})
  );
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // load the saved cart after mount (avoids SSR/client mismatch)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore corrupt cart data */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage full / private mode */
    }
  }, [items]);

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((p) => sameItem(p, item.productId, item.attrs));
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + item.qty };
        return next;
      }
      return [...prev, item];
    });
  };

  const setQty = (productId: number, attrs: Record<string, string>, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((p) => !sameItem(p, productId, attrs))
        : prev.map((p) => (sameItem(p, productId, attrs) ? { ...p, qty } : p))
    );
  };

  const removeItem = (productId: number, attrs: Record<string, string>) => {
    setItems((prev) => prev.filter((p) => !sameItem(p, productId, attrs)));
  };

  const clear = () => setItems([]);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);

  return (
    <CartContext.Provider value={{ items, count, total, addItem, setQty, removeItem, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
