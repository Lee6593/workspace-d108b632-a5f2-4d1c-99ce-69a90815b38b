// POST /api/admin/restock - add new stock to a product and record it.
// Restock Control + master admin.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const admin = await requireAdminApi("restock");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const productId = Number(body.productId);
    const qty = Math.floor(Number(body.qty));
    if (!Number.isFinite(qty) || qty === 0) {
      return NextResponse.json({ error: "Enter how many items were restocked." }, { status: 400 });
    }

    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const newStock = Math.max(0, product.stock + qty);
    await db.$transaction([
      db.product.update({ where: { id: productId }, data: { stock: newStock } }),
      db.restockLog.create({
        data: {
          productId,
          type: "RESTOCK",
          quantity: qty,
          note: String(body.note ?? `by ${admin.username}`).slice(0, 300),
        },
      }),
    ]);

    return NextResponse.json({ ok: true, stock: newStock });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not record the restock." }, { status: 500 });
  }
}
