// =====================================================================
// STOREFRONT HOME PAGE
// Banners chosen in the admin panel are rendered at three placements:
//   HOME_TOP (hero)  ->  product grid  ->  HOME_MIDDLE  ->  HOME_BOTTOM
// The theme (black/white) and products-per-row (2/4) also come from
// the admin settings, so a reload is all it takes to see changes.
// =====================================================================

import { db, getSettings, readImages, readAttributes } from "@/lib/db";
import BannerBlock from "@/components/BannerBlock";
import ProductGrid from "@/components/ProductGrid";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, banners, products] = await Promise.all([
    getSettings(),
    db.banner.findMany({ where: { enabled: true }, orderBy: { sortOrder: "asc" } }),
    db.product.findMany({ where: { active: true }, orderBy: { createdAt: "desc" } }),
  ]);

  const byPlacement = (p: string) => banners.filter((b) => b.placement === p);

  return (
    <div className="container">
      {byPlacement("HOME_TOP").map((b) => (
        <BannerBlock key={b.id} banner={b} />
      ))}

      <section id="products">
        <h2 className="section-title">Products</h2>
        <p className="section-sub">Everything we have in store right now.</p>
        <ProductGrid
          columns={settings.productColumns === 2 ? 2 : 4}
          products={products.map((p) => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            price: p.price,
            images: readImages(p.images),
            attributes: readAttributes(p.attributes),
            stock: p.stock,
          }))}
        />
      </section>

      {byPlacement("HOME_MIDDLE").map((b) => (
        <BannerBlock key={b.id} banner={b} />
      ))}

      {byPlacement("HOME_BOTTOM").map((b) => (
        <BannerBlock key={b.id} banner={b} />
      ))}
    </div>
  );
}
