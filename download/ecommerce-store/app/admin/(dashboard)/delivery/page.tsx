// DELIVERY page (Delivery Control + Master Admin).
// All orders with delivery status updates and the (decrypted) address.

import { db, readOrderItems } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import { decrypt } from "@/lib/crypto";
import OrderRow from "@/components/admin/OrderRow";
import { formatPrice } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AdminDeliveryPage() {
  await requireAdminPage("delivery");

  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { customer: { select: { id: true, name: true, email: true } } },
  });

  const rows = orders.map((o) => ({
    id: o.id,
    customerName: o.customer.name,
    customerEmail: o.customer.email,
    itemSummary: readOrderItems(o.items)
      .map((i) => `${i.name} × ${i.qty}`)
      .join(", "),
    total: o.total,
    totalLabel: formatPrice(o.total),
    status: o.status,
    address: decrypt(o.deliveryAddress),
    note: o.note,
  }));

  return (
    <div>
      <h1>Delivery</h1>
      <p className="page-sub">Track every order and move it through Pending → Confirmed → Shipped → Delivered.</p>

      {rows.length === 0 ? (
        <div className="panel">
          <p className="muted">No orders yet.</p>
        </div>
      ) : (
        rows.map((o) => <OrderRow key={o.id} order={o} />)
      )}
    </div>
  );
}
