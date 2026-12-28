"use client";

// One order on the delivery page: items, customer, address (reveal on
// demand) and a status selector.

import { useState } from "react";
import { useRouter } from "next/navigation";

type OrderRowData = {
  id: number;
  customerName: string;
  customerEmail: string;
  itemSummary: string;
  totalLabel: string;
  status: string;
  address: string;
  note: string;
};

const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function OrderRow({ order }: { order: OrderRowData }) {
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [showAddress, setShowAddress] = useState(false);
  const [busy, setBusy] = useState(false);

  async function updateStatus(next: string) {
    if (next === "CANCELLED" && !confirm("Cancel this order? The stock will be returned to inventory.")) {
      setStatus(status);
      return;
    }
    setBusy(true);
    await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setStatus(next);
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="panel">
      <div className="flex" style={{ justifyContent: "space-between" }}>
        <h2>
          Order #{order.id} · {order.totalLabel}
        </h2>
        <span className={`order-status ${status}`}>{status}</span>
      </div>

      <p className="mt-1">
        <b>{order.customerName}</b> <span className="muted">({order.customerEmail})</span>
      </p>
      <p className="muted">{order.itemSummary}</p>

      {order.note && (
        <p className="muted" style={{ fontStyle: "italic" }}>
          Note: {order.note}
        </p>
      )}

      <div className="flex mt-2">
        <select value={status} onChange={(e) => updateStatus(e.target.value)} disabled={busy} style={{ maxWidth: "220px" }}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setShowAddress(!showAddress)}
        >
          {showAddress ? "Hide address" : "Show address"}
        </button>
      </div>

      {showAddress && (
        <p className="mt-2" style={{ whiteSpace: "pre-line", padding: "12px", background: "var(--surface-2)", borderRadius: "8px" }}>
          {order.address || "(decryption failed - wrong ENCRYPTION_KEY?)"}
        </p>
      )}
    </div>
  );
}
