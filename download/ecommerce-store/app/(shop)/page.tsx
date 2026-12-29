// =====================================================================
// STOREFRONT HOME PAGE
// Banners chosen in the admin panel are rendered at three placements:
//   HOME_TOP (hero)  ->  product grid  ->  HOME_MIDDLE  ->  HOME_BOTTOM
// Category filters are shown above the product grid in admin order.
// =====================================================================

import Link from "next/link";
import { db, getSettings, readImages, readAttributes } from "@/lib/db";
import BannerBlock from "@/components/BannerBlock";
import ProductGrid from "@/components/ProductGrid";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams?: { category?: string };
}) {
  const categorySlug = searchParams?.category;

  const [settings, banners, categories, products] = await Promise.all([
    getSettings(),
    db.banner.findMany({ where: { enabled: true }, orderBy: { sortOrder: "asc" } }),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    db.product.findMany({
      where: {
        active: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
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

        {categories.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
            <Link
              href="/"
              className="btn btn-outline btn-sm"
              style={{ fontWeight: !categorySlug ? "bold" : "normal" }}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/?category=${c.slug}`}
                className="btn btn-outline btn-sm"
                style={{ fontWeight: categorySlug === c.slug ? "bold" : "normal" }}
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}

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
            categoryName: p.category?.name ?? null,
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
