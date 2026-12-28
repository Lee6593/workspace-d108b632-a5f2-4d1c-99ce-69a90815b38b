// INVENTORY page (Inventory Admin + Master Admin).
// Set exact stock levels and low-stock thresholds; every change is logged.

import { db, readImages } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import InventoryRow from "@/components/admin/InventoryRow";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  await requireAdminPage("inventory");

  const products = await db.product.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <h1>Inventory</h1>
      <p className="page-sub">Current stock levels. Set the exact count or change the low-stock threshold.</p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Product</th>
              <th>Stock</th>
              <th>Threshold</th>
              <th>Set stock to</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <InventoryRow
                key={p.id}
                product={{
                  id: p.id,
                  name: p.name,
                  image: readImages(p.images)[0] || "/product/placeholder.svg",
                  stock: p.stock,
                  lowStockThreshold: p.lowStockThreshold,
                }}
              />
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="muted" style={{ textAlign: "center", padding: "28px" }}>
                  No products yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
