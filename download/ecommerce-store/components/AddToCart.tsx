"use client";

// Product page buy box: pick attributes (if any), choose quantity,
// then Add to Cart or Buy Now (goes straight to checkout).

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import type { ProductAttribute } from "@/lib/db";

export default function AddToCart({
  product,
  image,
}: {
  product: { id: number; slug: string; name: string; price: number; stock: number; attributes: ProductAttribute[] };
  image: string;
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const selects = product.attributes.filter((a) => a.type === "select" && (a.options?.length ?? 0) > 0);
  const [chosen, setChosen] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const a of product.attributes) {
      if (a.type === "select") init[a.name] = a.options?.[0] ?? a.value ?? "";
      else if (a.value) init[a.name] = a.value;
    }
    return init;
  });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const out = product.stock <= 0;

  function currentCartItem() {
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image,
      price: product.price,
      qty,
      attrs: chosen,
      stock: product.stock,
    };
  }

  function add() {
    addItem(currentCartItem());
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  function buyNow() {
    addItem(currentCartItem());
    router.push("/checkout");
  }

  return (
    <div>
      {selects.map((a) => (
        <div className="attr-group" key={a.name}>
          <label>{a.name}</label>
          <select
            value={chosen[a.name] ?? ""}
            onChange={(e) => setChosen({ ...chosen, [a.name]: e.target.value })}
          >
            {a.options?.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      ))}

      <div className="attr-group">
        <label>Quantity</label>
        <div className="qty-stepper">
          <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">
            −
          </button>
          <span className="qty-value">{qty}</span>
          <button
            type="button"
            onClick={() => setQty(Math.min(product.stock, qty + 1))}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      <div className="buy-row">
        <button className="btn" onClick={add} disabled={out}>
          {out ? "Sold out" : "Add to Cart"}
        </button>
        <button className="btn btn-outline" onClick={buyNow} disabled={out}>
          Buy Now
        </button>
      </div>
      {added && <p className="form-ok mt-1">✓ Added to cart</p>}
    </div>
  );
}
