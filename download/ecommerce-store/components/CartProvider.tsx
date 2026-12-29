"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  attrs: Record<string, string>;
  stock: number;
};

type CartContextType = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQty: (index: number, qty: number) => void;
  setQty: (index: number, qtyOrAttrs: number | Record<string, string>, qty?: number) => void;
  removeItem: (index: number, attrs?: Record<string, string>) => void;
  remove: (index: number, attrs?: Record<string, string>) => void;
  clear: () => void;
  total: number;
  count: number;
};

const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "monostore-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(newItem: CartItem) {
    setItems((prev) => {
      const existing = prev.find(
        (i) =>
          i.productId === newItem.productId &&
          JSON.stringify(i.attrs) === JSON.stringify(newItem.attrs)
      );

      const currentQty = existing ? existing.qty : 0;
      const nextQty = currentQty + newItem.qty;

      if (newItem.stock <= 0) {
        alert("Sold out.");
        return prev;
      }

      if (nextQty > newItem.stock) {
        alert(`Only ${newItem.stock} left in stock.`);
        return prev;
      }

      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, qty: nextQty, stock: newItem.stock } : i
        );
      }
      return [...prev, { ...newItem }];
    });
  }

  function updateQty(index: number, qty: number) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, qty: Math.min(Math.max(1, qty), item.stock) }
          : item
      )
    );
  }

  // Supports both setQty(index, qty) and setQty(index, attrs, qty)
  function setQty(index: number, qtyOrAttrs: number | Record<string, string>, qty?: number) {
    if (typeof qtyOrAttrs === "number") {
      updateQty(index, qtyOrAttrs);
    } else if (typeof qty === "number") {
      updateQty(index, qty);
    }
  }

  // Supports both removeItem(index) and removeItem(index, attrs)
  function removeItem(index: number, _attrs?: Record<string, string>) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function clear() {
    setItems([]);
  }

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQty,
        setQty,
        removeItem,
        remove: removeItem,
        clear,
        total,
        count,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
