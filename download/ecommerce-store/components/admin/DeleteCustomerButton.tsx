"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteCustomerButton({
  customerId,
  customerName,
}: {
  customerId: number;
  customerName: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (!confirm(`Delete customer "${customerName}"? This cannot be undone.`)) return;

    setBusy(true);
    try {
      const res = await fetch(`/api/admin/customers/${customerId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Could not delete customer");
        return;
      }
      router.refresh();
    } catch {
      alert("Network error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={busy}
      className="btn btn-danger btn-sm"
    >
      {busy ? "Deleting..." : "Delete"}
    </button>
  );
}
