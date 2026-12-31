// CUSTOMERS page (Delivery Control + Master Admin).
// All registered customers - details are decrypted for display here.

import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import { decrypt, mask } from "@/lib/crypto";
import { formatDate } from "@/lib/config";
import DeleteCustomerButton from "@/components/admin/DeleteCustomerButton";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requireAdminPage("customers");

  const customers = await db.customer.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  return (
    <div>
      <h1>Customers</h1>
      <p className="page-sub">
        Every registered customer. Phone and address are stored encrypted (AES-256-GCM) and only
        decrypted here.
      </p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Orders</th>
              <th>Joined</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>
                  <b>{c.name}</b>
                </td>
                <td>{c.email}</td>
                <td>{decrypt(c.phone) || "-"}</td>
                <td className="muted" style={{ maxWidth: "260px" }}>
                  {c.address ? mask(decrypt(c.address)) : "-"}
                </td>
                <td>{c._count.orders}</td>
                <td>{formatDate(c.createdAt)}</td>
                <td>
                  <DeleteCustomerButton customerId={c.id} customerName={c.name} />
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={7} className="muted" style={{ textAlign: "center", padding: "28px" }}>
                  No customers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
