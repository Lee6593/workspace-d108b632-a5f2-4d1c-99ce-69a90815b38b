"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/config";
import type { ProductAttribute } from "@/lib/db";

export type CardProduct = {
  id: number;
  slug: string;
  name: string;
  price: number;
  images: string[];
  attributes: ProductAttribute[];
  stock: number;
  categoryName?: string | null;
};

export default function ProductCard({ product }: { product: CardProduct }) {
  const { addItem } = useCart();
  const [stock, setStock] = useState(product.stock);
  const image = product.images[0] || "/product/placeholder.svg";
  const needsChoice = product.attributes.some((a) => a.type === "select" && (a.options?.length ?? 0) > 1);
  const out = stock <= 0;

  // Poll stock every 15 seconds so other customers see updates
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/products/${product.id}/stock`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setStock(data.stock);
        }
      } catch {
        // ignore transient errors
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [product.id]);

  function addToCart() {
    const attrs: Record<string, string> = {};
    for (const a of product.attributes) {
      if (a.type === "select") attrs[a.name] = a.options?.[0] ?? a.value ?? "";
      else if (a.value) attrs[a.name] = a.value;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image,
      price: product.price,
      qty: 1,
      attrs,
      stock,
    });
  }

  return (
    <article className="product-card">
      <Link href={`/product/${product.slug}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="thumb" src={image} alt={product.name} loading="lazy" />
      </Link>
      <div className="card-body">
        {product.categoryName && (
          <span className="muted" style={{ fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {product.categoryName}
          </span>
        )}
        <Link href={`/product/${product.slug}`} className="card-name">
          {product.name}
        </Link>
        <div className="flex">
          <span className="badge low">{stock > 0 ? `${stock} in stock` : ""}</span>
          {out && <span className="badge out">Sold out</span>}
        </div>
        <div className="card-foot">
          <span className="price">{formatPrice(product.price)}</span>
          {out ? (
            <button className="btn btn-sm" disabled>
              Sold out
            </button>
          ) : needsChoice ? (
            <Link className="btn btn-sm" href={`/product/${product.slug}`}>
              Choose options
            </Link>
          ) : (
            <button className="btn btn-sm" onClick={addToCart}>
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
