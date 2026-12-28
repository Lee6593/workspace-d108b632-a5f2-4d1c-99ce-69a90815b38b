"use client";

// One admin account row: reset password, activate/deactivate, delete.

import { useState } from "react";
import { useRouter } from "next/navigation";

type AdminRow = {
  id: number;
  username: string;
  role: string;
  roleLabel: string;
  active: boolean;
  isSelf: boolean;
  created: string;
};

export default function AdminUserRow({ admin }: { admin: AdminRow }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    await fetch(`/api/admin/admins/${admin.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    router.refresh();
    setBusy(false);
  }

  async function resetPassword() {
    const password = prompt(`New password for "${admin.username}" (min. 8 characters):`);
    if (!password) return;
    if (password.length < 8) return alert("Password must be at least 8 characters.");
    await patch({ password });
    alert("Password updated.");
  }

  async function remove() {
    if (!confirm(`Delete admin "${admin.username}"?`)) return;
    setBusy(true);
    await fetch(`/api/admin/admins/${admin.id}`, { method: "DELETE" });
    router.refresh();
    setBusy(false);
  }

  return (
    <tr>
      <td>
        <b>{admin.username}</b>
        {admin.isSelf && <span className="badge" style={{ marginLeft: "8px" }}>you</span>}
      </td>
      <td>{admin.roleLabel}</td>
      <td>{admin.active ? <span className="badge low">Active</span> : <span className="badge out">Disabled</span>}</td>
      <td className="muted">{admin.created}</td>
      <td>
        <div className="inline-form">
          <button className="btn btn-outline btn-sm" onClick={resetPassword} disabled={busy || admin.isSelf}>
            Reset password
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => patch({ active: !admin.active })} disabled={busy || admin.isSelf}>
            {admin.active ? "Disable" : "Enable"}
          </button>
          <button className="btn btn-danger btn-sm" onClick={remove} disabled={busy || admin.isSelf}>
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
