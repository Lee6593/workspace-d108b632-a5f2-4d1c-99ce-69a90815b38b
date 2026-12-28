"use client";

// Create a new sub-admin: username + password + job role.

import { useState } from "react";
import { useRouter } from "next/navigation";

const ROLES = [
  { value: "DESIGN_ADMIN", label: "Design Admin - theme, banners, grid layout" },
  { value: "INVENTORY_ADMIN", label: "Inventory Admin - stock levels" },
  { value: "PRODUCT_ADMIN", label: "Product Control - products, pictures, attributes" },
  { value: "DELIVERY_ADMIN", label: "Delivery Control - orders, delivery status, customers" },
  { value: "RESTOCK_ADMIN", label: "Restock Control - low-stock alerts, restocking" },
];

export default function NewAdminForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("DESIGN_ADMIN");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setOk("");
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create the sub-admin.");
      setOk(`Created "${username}". Give them the password you set.`);
      setUsername("");
      setPassword("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the sub-admin.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h2>➕ Create sub-admin</h2>
      <p className="panel-sub">They log in at /admin/login with the user id and password you set.</p>
      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="field">
            <label>User id</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="e.g. sarah_design" />
          </div>
          <div className="field">
            <label>Password (min. 8 characters)</label>
            <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="at least 8 characters" />
          </div>
          <div className="field span-2">
            <label>Job role (what they can see)</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        {ok && <p className="form-ok">{ok}</p>}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Creating..." : "Create sub-admin"}
        </button>
      </form>
    </div>
  );
}
