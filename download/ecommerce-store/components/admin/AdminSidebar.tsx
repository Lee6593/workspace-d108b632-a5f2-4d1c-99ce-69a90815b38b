"use client";

// Admin sidebar. Each sub-admin only sees the links for their job -
// the same rules are enforced on the server (page guards + API guards).

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ADMIN_PAGES, ROLE_LABELS } from "@/lib/roles";
import type { Role } from "@prisma/client";

export default function AdminSidebar({
  role,
  username,
  pages,
}: {
  role: Role;
  username: string;
  pages: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const visible = ADMIN_PAGES.filter((p) => pages.includes(p.key));

  return (
    <aside className="admin-sidebar">
      <div className="brand">Admin Panel</div>
      {visible.map((p) => {
        const active = p.href === "/admin" ? pathname === "/admin" : pathname.startsWith(p.href);
        return (
          <Link key={p.key} href={p.href} className={`side-link${active ? " active" : ""}`}>
            <span aria-hidden>{p.icon}</span> {p.label}
          </Link>
        );
      })}

      <div className="side-user">
        <b>{username}</b>
        {ROLE_LABELS[role]}
        <button className="btn btn-outline btn-sm logout-btn" onClick={logout}>
          Log out
        </button>
      </div>
    </aside>
  );
}
