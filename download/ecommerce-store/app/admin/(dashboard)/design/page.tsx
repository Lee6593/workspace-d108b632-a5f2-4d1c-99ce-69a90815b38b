// DESIGN & BANNERS page (Design Admin + Master Admin).
// - Background colour: black or white (site-wide)
// - Products per row: 2 or 4
// - Banners: choose the placement and the details inside each banner

import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import DesignSettingsForm from "@/components/admin/DesignSettingsForm";
import BannerEditor from "@/components/admin/BannerEditor";

export const dynamic = "force-dynamic";

export default async function AdminDesignPage() {
  const admin = await requireAdminPage("design");
  const [settings, banners] = await Promise.all([
    db.siteSetting.findUnique({ where: { id: 1 } }),
    db.banner.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }] }),
  ]);

  return (
    <div>
      <h1>Design &amp; Banners</h1>
      <p className="page-sub">Control how the storefront looks - changes apply immediately after a reload.</p>

      <DesignSettingsForm
        initialTheme={settings?.theme === "black" ? "black" : "white"}
        initialColumns={settings?.productColumns === 2 ? 2 : 4}
      />

      <div className="panel">
        <h2>Banners</h2>
        <p className="panel-sub">
          Pick where each banner appears and what it says. A banner without a picture uses a theme
          gradient; with a picture it becomes a full-width hero image.
        </p>

        {banners.map((b) => (
          <BannerEditor key={b.id} banner={b} />
        ))}

        <h2 className="mt-3">➕ New banner</h2>
        <BannerEditor />
      </div>
    </div>
  );
}
