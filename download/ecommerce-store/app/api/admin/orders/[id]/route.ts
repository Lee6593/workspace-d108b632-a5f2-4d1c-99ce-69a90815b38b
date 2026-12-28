// PATCH /api/admin/orders/[id] - update delivery status.
// Delivery Control + master admin.

import { NextRequest, NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdminApi("delivery");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const id = Number(params.id);
    const body = await req.json();
    const status = String(body.status ?? "") as OrderStatus;
    if (!STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });

    const order = await db.order.findUnique({ where: { id } });
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

    // restock when an order is cancelled
    if (status === "CANCELLED" && order.status !== "CANCELLED") {
      const items = (order.items as { productId: number; qty: number }[]) ?? [];
      await db.$transaction([
        ...items.map((it) =>
          db.product.update({ where: { id: it.productId }, data: { stock: { increment: it.qty } } })
        ),
        db.order.update({ where: { id }, data: { status } }),
      ]);
    } else {
      await db.order.update({ where: { id }, data: { status } });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not update the order." }, { status: 500 });
  }
}
