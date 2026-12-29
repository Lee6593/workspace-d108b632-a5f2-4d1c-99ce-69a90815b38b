"use client";

// Master-admin store settings form.

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SettingsForm({
  initial,
  providers,
}: {
  initial: {
    storeName: string;
    customerLoginEnabled: boolean;
    paymentProvider: string;
    shippingFee: number;
  };
  providers: { key: string; label: string }[];
}) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setOk("");
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setOk("Saved.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={save}>
      <h2>General</h2>
      <p className="panel-sub">Store identity, customer accounts, payment and shipping.</p>

      <div className="form-grid">
        <div className="field">
          <label>Store name</label>
          <input
            value={form.storeName}
            onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            required
            minLength={2}
          />
        </div>
        <div className="field">
          <label>Customer login (storefront accounts)</label>
          <select
            value={form.customerLoginEnabled ? "on" : "off"}
            onChange={(e) => setForm({ ...form, customerLoginEnabled: e.target.value === "on" })}
          >
            <option value="on">Enabled - customers can register / log in</option>
            <option value="off">Disabled - hide login &amp; registration</option>
          </select>
        </div>
        <div className="field">
          <label>Shipping fee ($)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.shippingFee}
            onChange={(e) => setForm({ ...form, shippingFee: Number(e.target.value) })}
          />
          <p className="muted" style={{ fontSize: "0.82rem", marginTop: "4px" }}>
            Flat shipping fee added to every order. Set 0 for free shipping.
          </p>
        </div>
        <div className="field">
          <label>Payment provider</label>
          <select
            value={form.paymentProvider}
            onChange={(e) => setForm({ ...form, paymentProvider: e.target.value })}
          >
            {providers.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
          <p className="muted" style={{ fontSize: "0.82rem", marginTop: "4px" }}>
            Connect Stripe / PayPal later: add a file in lib/payments/, register it in
            lib/payments/index.ts, and it appears here.
          </p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}
      {ok && <p className="form-ok">{ok}</p>}
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Saving..." : "Save settings"}
      </button>
    </form>
  );
}
