// SUB-ADMINS page (Master Admin only).
// You (the master admin) create user ids + passwords for sub-admins and
// assign each one a job role. Sub-admins only see their own section.

import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/roles";
import AdminUserRow from "@/components/admin/AdminUserRow";
import NewAdminForm from "@/components/admin/NewAdminForm";
import { formatDate } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AdminAdminsPage() {
  const me = await requireAdminPage("admins");

  const admins = await db.adminUser.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div>
      <h1>Sub-Admins</h1>
      <p className="page-sub">
        Create user ids and passwords for your team. Each sub-admin only sees the sections for
        their job - you see everything.
      </p>

      <NewAdminForm />

      <div className="panel">
        <h2>Admin accounts</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <AdminUserRow
                  key={a.id}
                  admin={{
                    id: a.id,
                    username: a.username,
                    role: a.role,
                    roleLabel: ROLE_LABELS[a.role],
                    active: a.active,
                    isSelf: a.id === me.id,
                    created: formatDate(a.createdAt),
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
