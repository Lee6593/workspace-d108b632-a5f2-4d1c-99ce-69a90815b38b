// Customer login page. If the master admin turned customer login off in
// the admin panel, this page shows a notice instead.

import { redirect } from "next/navigation";
import { getSettings } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import LoginForm from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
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

  return <LoginForm next={searchParams.next ?? "/account"} />;
}
