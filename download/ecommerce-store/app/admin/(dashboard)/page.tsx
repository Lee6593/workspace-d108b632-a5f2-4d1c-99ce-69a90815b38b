// Admin dashboard - a quick overview for every admin role.
// (Details pages are per role; the master admin sees everything.)

import Link from "next/link";
import { db, readImages } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const admin = await requireAdminPage("dashboard");

  const [productCount, customerCount, orderCount, pendingOrders, lowStock, recentOrders] = await Promise.all([
    db.product.count(),
    db.customer.count(),
    db.order.count(),
    db.order.count({ where: { status: "PENDING" } }),
    db.product.findMany({ where: { stock: { lte: db.product.fields.lowStockThreshold } }, take: 8, orderBy: { stock: "asc" } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { customer: { select: { name: true } } } }),
  ]);

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="page-sub">Welcome back, {admin.username}.</p>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="num">{productCount}</div>
          <div className="lbl">Products</div>
        </div>
        <div className="stat-card">
          <div className="num">{customerCount}</div>
          <div className="lbl">Customers</div>
        </div>
        <div className="stat-card">
          <div className="num">{orderCount}</div>
          <div className="lbl">Total orders</div>
        </div>
        <div className="stat-card">
          <div className="num">{pendingOrders}</div>
          <div className="lbl">Pending orders</div>
        </div>
      </div>

      <div className="panel">
        <h2>⚠️ Low stock</h2>
        <p className="panel-sub">Products at or below their low-stock threshold.</p>
        {lowStock.length === 0 ? (
          <p className="muted">All good - nothing is running low.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Product</th>
                  <th>Stock</th>
                  <th>Threshold</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="table-thumb" src={readImages(p.images)[0] || "/product/placeholder.svg"} alt="" />
                    </td>
                    <td>{p.name}</td>
                    <td>
                      <span className="badge out">{p.stock} left</span>
                    </td>
                    <td className="muted">{p.lowStockThreshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>🧾 Recent orders</h2>
        <p className="panel-sub">Latest orders across the store.</p>
        {recentOrders.length === 0 ? (
          <p className="muted">No orders yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.customer.name}</td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>{formatPrice(o.total)}</td>
                    <td>
                      <span className={`order-status ${o.status}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-2">
          <Link className="btn btn-outline btn-sm" href="/admin/delivery">
            Manage deliveries
          </Link>
        </p>
      </div>
    </div>
  );
}
