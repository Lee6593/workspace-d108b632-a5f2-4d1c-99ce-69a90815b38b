// Admin login page (separate from customer login).

import AdminLoginForm from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return (
    <div className="admin-login-wrap">
      <AdminLoginForm />
    </div>
  );
}
