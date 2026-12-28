// Order confirmation / status page (only the owner can see it).
// Items use the same layout as the cart: picture left, x qty right.

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db, readOrderItems } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { decrypt } from "@/lib/crypto";
import { formatDate, formatPrice, ORDER_STATUS_LABELS } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");

  const orderId = Number(params.id);
  if (!Number.isInteger(orderId)) notFound();

  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.customerId !== user.id) notFound();

  const items = readOrderItems(order.items);

  return (
    <div className="container">
      <div className="empty" style={{ padding: "32px 0 0" }}>
        <div className="big">✅</div>
        <h1 style={{ fontSize: "1.4rem" }}>Order #{order.id} placed</h1>
        <p>
          Placed on {formatDate(order.createdAt)} · Status:{" "}
          <span className={`order-status ${order.status}`}>{ORDER_STATUS_LABELS[order.status]}</span>
        </p>
      </div>

      <div className="checkout-layout">
        <div className="panel">
          <h2 style={{ fontSize: "1.1rem", marginBottom: "8px" }}>Items</h2>
          {items.map((item, i) => (
            <div className="cart-row" key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="row-img" src={item.image || "/product/placeholder.svg"} alt={item.name} />
              <div className="row-info">
                <Link href={`/product/${item.slug}`} className="row-name">
                  {item.name}
                </Link>
                <div className="row-attrs">
                  {Object.entries(item.attrs || {})
                    .filter(([, v]) => v)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(" · ")}
                </div>
              </div>
              <div className="row-right">
                <span className="qty-marker">× {item.qty}</span>
                <span className="row-line-total">{formatPrice(item.price * item.qty)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <div className="summary-line">
            <span>Payment</span>
            <span className="muted">{order.paymentMethod} · {order.paymentStatus}</span>
          </div>
          <div className="summary-line total">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
          <h3 className="mt-2" style={{ fontSize: "1rem" }}>Deliver to</h3>
          <p className="muted" style={{ whiteSpace: "pre-line" }}>{decrypt(order.deliveryAddress)}</p>
          {order.note && (
            <>
              <h3 style={{ fontSize: "1rem" }}>Note</h3>
              <p className="muted">{order.note}</p>
            </>
          )}
          <Link className="btn mt-2" href="/#products">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
