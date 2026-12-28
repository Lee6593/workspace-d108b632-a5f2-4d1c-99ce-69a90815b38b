// RESTOCK page (Restock Control + Master Admin).
// Low-stock alerts, a quick "restock" action, and the full restock log.

import { db, readImages } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import RestockRow from "@/components/admin/RestockRow";
import { formatDate } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AdminRestockPage() {
  await requireAdminPage("restock");

  const [products, logs] = await Promise.all([
    db.product.findMany({ orderBy: { stock: "asc" } }),
    db.restockLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: { product: { select: { name: true } } },
    }),
  ]);

  const lowStock = products.filter((p) => p.stock <= p.lowStockThreshold);

  return (
    <div>
      <h1>Restock</h1>
      <p className="page-sub">Everything at or below its threshold, plus the restock history.</p>

      <div className="panel">
        <h2>⚠️ Needs restocking ({lowStock.length})</h2>
        {lowStock.length === 0 ? (
          <p className="muted">Nothing needs restocking right now. 👍</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Product</th>
                  <th>Stock</th>
                  <th>Threshold</th>
                  <th>Add stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <RestockRow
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
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Restock history</h2>
        <p className="panel-sub">Every stock change made through inventory and restock.</p>
        {logs.length === 0 ? (
          <p className="muted">No records yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td>{formatDate(l.createdAt)}</td>
                    <td>{l.product.name}</td>
                    <td>{l.type === "RESTOCK" ? <span className="badge low">Restock</span> : <span className="badge">Adjust</span>}</td>
                    <td>{l.quantity > 0 ? `+${l.quantity}` : l.quantity}</td>
                    <td className="muted">{l.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
