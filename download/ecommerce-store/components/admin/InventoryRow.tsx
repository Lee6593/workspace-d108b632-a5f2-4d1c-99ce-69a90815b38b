"use client";

// One row of the inventory table: set the exact stock and threshold.

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function InventoryRow({
  product,
}: {
  product: { id: number; name: string; image: string; stock: number; lowStockThreshold: number };
}) {
  const router = useRouter();
  const [newStock, setNewStock] = useState(String(product.stock));
  const [threshold, setThreshold] = useState(String(product.lowStockThreshold));
  const [busy, setBusy] = useState(false);
  const low = product.stock <= product.lowStockThreshold;

  async function save() {
    setBusy(true);
    await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        newStock: Number(newStock),
        lowStockThreshold: Number(threshold),
      }),
    });
    router.refresh();
    setBusy(false);
  }

  return (
    <tr>
      <td>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="table-thumb" src={product.image} alt="" />
      </td>
      <td>{product.name}</td>
      <td>
        {low ? (
          <span className="badge out">{product.stock} left</span>
        ) : (
          <span className="badge low">{product.stock}</span>
        )}
      </td>
      <td>
        <input
          style={{ width: "70px" }}
          type="number"
          min="0"
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
        />
      </td>
      <td>
        <div className="inline-form">
          <input
            style={{ width: "90px" }}
            type="number"
            min="0"
            value={newStock}
            onChange={(e) => setNewStock(e.target.value)}
          />
          <button className="btn btn-sm" onClick={save} disabled={busy}>
            {busy ? "..." : "Save"}
          </button>
        </div>
      </td>
    </tr>
  );
}
