// Customer account page: order history.

import Link from "next/link";
import { redirect } from "next/navigation";
import { db, readOrderItems } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { formatDate, formatPrice, ORDER_STATUS_LABELS } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");

  const orders = await db.order.findMany({
    where: { customerId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container" style={{ padding: "32px 20px" }}>
      <h1 style={{ fontSize: "1.5rem" }}>Hi {user.name} 👋</h1>
      <p className="muted mb-2">Your order history.</p>

      {orders.length === 0 ? (
        <div className="empty">
          <div className="big">📦</div>
          <p>No orders yet.</p>
          <Link className="btn btn-outline btn-sm mt-1" href="/#products">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="table-wrap mt-2">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/order/${o.id}`} style={{ textDecoration: "underline" }}>
                      #{o.id}
                    </Link>
                  </td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{readOrderItems(o.items).reduce((s, i) => s + i.qty, 0)}</td>
                  <td>{formatPrice(o.total)}</td>
                  <td>
                    <span className={`order-status ${o.status}`}>{ORDER_STATUS_LABELS[o.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
