// PRODUCTS list (Product Control + Master Admin).
// Add / edit products with pictures and attributes - they show up in
// the storefront after the next reload.

import Link from "next/link";
import { db, readImages, readAttributes } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import { formatPrice } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams?: { category?: string };
}) {
  await requireAdminPage("products");

  const categoryFilter = searchParams?.category;

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: categoryFilter
        ? { category: { slug: categoryFilter } }
        : undefined,
      include: { category: true },
      orderBy: { updatedAt: "desc" },
    }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <div className="flex" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Products</h1>
          <p className="page-sub">Add, edit and manage everything you sell - pictures, attributes and prices.</p>
        </div>
        <div className="flex" style={{ gap: "10px", alignItems: "center" }}>
          <form method="GET" className="flex" style={{ gap: "8px", alignItems: "center" }}>
            <select
              name="category"
              defaultValue={categoryFilter || ""}
              style={{ padding: "8px 10px", borderRadius: "8px", border: "1px solid #ddd" }}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <button className="btn btn-outline btn-sm" type="submit">
              Filter
            </button>
          </form>
          <Link className="btn" href="/admin/products/new">
            ➕ New product
          </Link>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Attributes</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="table-thumb" src={readImages(p.images)[0] || "/product/placeholder.svg"} alt="" />
                </td>
                <td>
                  <b>{p.name}</b>
                  <div className="muted" style={{ fontSize: "0.8rem" }}>
                    /{p.slug}
                  </div>
                </td>
                <td>
                  {p.category ? (
                    <span className="badge" style={{ background: "#f3f3f3", color: "#333" }}>
                      {p.category.name}
                    </span>
                  ) : (
                    <span className="muted" style={{ fontSize: "0.85rem" }}>No category</span>
                  )}
                </td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock}</td>
                <td className="muted" style={{ fontSize: "0.85rem" }}>
                  {readAttributes(p.attributes)
                    .map((a) => a.name)
                    .join(", ") || "-"}
                </td>
                <td>{p.active ? <span className="badge low">Live</span> : <span className="badge out">Hidden</span>}</td>
                <td>
                  <Link className="btn btn-outline btn-sm" href={`/admin/products/${p.id}`}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={8} className="muted" style={{ textAlign: "center", padding: "28px" }}>
                  No products yet - create your first one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
