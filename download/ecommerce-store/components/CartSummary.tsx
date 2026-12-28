"use client";

// Cart totals panel with the big "Proceed to Checkout" button.
// Used on the cart page. (The checkout page has its own summary
// inside the order form.)

import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/config";

export default function CartSummary({ checkoutHref }: { checkoutHref: string }) {
  const { items, total, count } = useCart();

  if (items.length === 0) return null;

  return (
    <aside className="cart-summary">
      <h2 style={{ fontSize: "1.15rem", marginBottom: "12px" }}>Summary</h2>
      <div className="summary-line">
        <span>Items</span>
        <span>{count}</span>
      </div>
      <div className="summary-line">
        <span>Subtotal</span>
        <span>{formatPrice(total)}</span>
      </div>
      <div className="summary-line">
        <span>Shipping</span>
        <span className="muted">To be arranged</span>
      </div>
      <div className="summary-line total">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
      <Link className="btn btn-lg mt-2" href={checkoutHref}>
        Proceed to Checkout
      </Link>
      <Link className="btn btn-outline btn-sm mt-1" href="/#products" style={{ width: "100%" }}>
        Continue shopping
      </Link>
    </aside>
  );
}
