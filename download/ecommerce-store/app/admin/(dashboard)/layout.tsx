// Admin area layout (guards every /admin/* page except /admin/login).
// Verifies the admin session and renders only the sidebar sections
// that belong to the admin's role.

import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import { ROLE_PAGES } from "@/lib/roles";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");

  return (
    <div className="admin-body">
      <AdminSidebar role={admin.role} username={admin.username} pages={ROLE_PAGES[admin.role]} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
