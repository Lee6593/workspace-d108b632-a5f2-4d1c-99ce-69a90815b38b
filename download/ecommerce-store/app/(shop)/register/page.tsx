// Customer registration page (can be disabled by the master admin).

import { redirect } from "next/navigation";
import { getSettings } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import RegisterForm from "@/components/RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const [settings, user] = await Promise.all([getSettings(), getSessionUser()]);
  if (user) redirect("/account");

  if (!settings.customerLoginEnabled) {
    return (
      <div className="container">
        <div className="empty">
          <div className="big">🔒</div>
          <p>Customer accounts are currently disabled.</p>
          <p>Please check back later.</p>
        </div>
      </div>
    );
  }

  return <RegisterForm />;
}
