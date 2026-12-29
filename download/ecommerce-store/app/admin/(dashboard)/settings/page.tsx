// STORE SETTINGS page (Master Admin only).
// Store name, customer login on/off, payment provider, shipping fee.

import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import { listProviders } from "@/lib/payments";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdminPage("settings");

  const [settings, providers] = await Promise.all([
    db.siteSetting.findUnique({ where: { id: 1 } }),
    Promise.resolve(listProviders()),
  ]);

  return (
    <div>
      <h1>Store Settings</h1>
      <p className="page-sub">Master-admin-only settings for the whole store.</p>

      <SettingsForm
        initial={{
          storeName: settings?.storeName ?? "My Store",
          customerLoginEnabled: settings?.customerLoginEnabled ?? true,
          paymentProvider: settings?.paymentProvider ?? "manual",
          shippingFee: settings?.shippingFee ?? 0,
        }}
        providers={providers}
      />

      <div className="panel">
        <h2>🛡️ Security &amp; data protection</h2>
        <p className="panel-sub">How this store protects your data (already built in):</p>
        <ul className="plain-list">
          <li>
            <span>Passwords</span>
            <span className="muted">bcrypt-hashed, never stored as plain text</span>
          </li>
          <li>
            <span>Customer phone / address / delivery address</span>
            <span className="muted">AES-256-GCM encrypted at rest</span>
          </li>
          <li>
            <span>Login sessions</span>
            <span className="muted">signed JWTs in httpOnly cookies</span>
          </li>
          <li>
            <span>Daily backups</span>
            <span className="muted">/api/cron/backup runs at 03:00 UTC via Vercel Cron</span>
          </li>
          <li>
            <span>Weekly SQL dump</span>
            <span className="muted">.github/workflows/backup.yml (add DATABASE_URL as a repo secret)</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
