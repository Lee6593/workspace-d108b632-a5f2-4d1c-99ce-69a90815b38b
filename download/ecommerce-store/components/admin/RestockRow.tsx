"use client";

// One low-stock product row with a quick restock action.

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RestockRow({
  product,
}: {
  product: { id: number; name: string; image: string; stock: number; lowStockThreshold: number };
}) {
  const router = useRouter();
  const [qty, setQty] = useState("10");
  const [busy, setBusy] = useState(false);

  async function restock() {
    const n = Number(qty);
    if (!Number.isFinite(n) || n === 0) return;
    setBusy(true);
    await fetch("/api/admin/restock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, qty: n }),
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
        <span className="badge out">{product.stock} left</span>
      </td>
      <td className="muted">{product.lowStockThreshold}</td>
      <td>
        <div className="inline-form">
          <input style={{ width: "90px" }} type="number" value={qty} onChange={(e) => setQty(e.target.value)} />
          <button className="btn btn-sm" onClick={restock} disabled={busy}>
            {busy ? "..." : "Restock"}
          </button>
        </div>
      </td>
    </tr>
  );
}
