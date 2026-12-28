// POST /api/admin/inventory - set stock / low-stock threshold for a
// product. Inventory admin + master admin. Every change is logged.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const admin = await requireAdminApi("inventory");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const productId = Number(body.productId);
    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const data: Record<string, unknown> = {};

    if (body.newStock !== undefined) {
      const newStock = Math.max(0, Math.floor(Number(body.newStock)) || 0);
      data.stock = newStock;
      if (newStock !== product.stock) {
        await db.restockLog.create({
          data: {
            productId,
            type: "ADJUST",
            quantity: newStock - product.stock,
            note: `Stock set to ${newStock} by ${admin.username}`,
          },
        });
      }
    }

    if (body.lowStockThreshold !== undefined) {
      data.lowStockThreshold = Math.max(0, Math.floor(Number(body.lowStockThreshold)) || 0);
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    const updated = await db.product.update({ where: { id: productId }, data });
    return NextResponse.json({ ok: true, product: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not update inventory." }, { status: 500 });
  }
}
