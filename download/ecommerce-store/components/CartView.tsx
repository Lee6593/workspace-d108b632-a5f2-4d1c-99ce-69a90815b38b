"use client";

// =====================================================================
// CART VIEW + CHECKOUT ITEM LIST
// The listing format required for both the cart and checkout pages:
//   [ product picture ]  [ name + attributes ]      [ × qty ]
// Picture on the LEFT, the "x 2" quantity marker on the RIGHT, with
// +/- steppers and the line total next to it.
// =====================================================================

import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/config";

export default function CartView({ editable = true }: { editable?: boolean }) {
  const { items, setQty, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="empty">
        <div className="big">🛒</div>
        <p>Your cart is empty.</p>
        <p className="mt-1">
          <Link className="btn btn-outline btn-sm" href="/#products">
            Continue shopping
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      {items.map((item, i) => (
        <div className="cart-row" key={`${item.productId}-${i}`}>
          {/* picture on the LEFT */}
          <Link href={`/product/${item.slug}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="row-img" src={item.image || "/product/placeholder.svg"} alt={item.name} />
          </Link>

          <div className="row-info">
            <Link href={`/product/${item.slug}`} className="row-name">
              {item.name}
            </Link>
            <div className="row-attrs">
              {Object.entries(item.attrs || {})
                .filter(([, v]) => v)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" · ")}
            </div>
          </div>

          {/* "x qty" on the RIGHT */}
          <div className="row-right">
            <span className="qty-marker">× {item.qty}</span>
            {editable ? (
              <div className="qty-stepper">
                <button type="button" onClick={() => setQty(item.productId, item.attrs, item.qty - 1)} aria-label="Decrease">
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setQty(item.productId, item.attrs, item.qty + 1)}
                  aria-label="Increase"
                >
                  +
                </button>
              </div>
            ) : null}
            <span className="row-line-total">{formatPrice(item.price * item.qty)}</span>
            {editable ? (
              <button className="remove-btn" type="button" onClick={() => removeItem(item.productId, item.attrs)}>
                Remove
              </button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
