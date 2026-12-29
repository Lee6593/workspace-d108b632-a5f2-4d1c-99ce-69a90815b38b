import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items = body.items as { productId: number; qty: number; name?: string }[];

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    const order = await db.$transaction(async (tx) => {
      let subtotal = 0;

      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) {
          throw new Error(`Product not found (${item.productId})`);
        }
        if (!product.active) {
          throw new Error(`${product.name} is currently unavailable.`);
        }
        if (item.qty <= 0) {
          throw new Error("Invalid quantity.");
        }
        if (item.qty > product.stock) {
          throw new Error(`Only ${product.stock} left of ${product.name}.`);
        }

        // Atomic decrement: only succeeds if stock >= qty
        const res = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.qty } },
          data: { stock: { decrement: item.qty } },
        });
        if (res.count === 0) {
          throw new Error(`${product.name} just sold out.`);
        }

        subtotal += product.price * item.qty;
      }

      const settings = await tx.siteSetting.findUnique({ where: { id: 1 } });
      const shippingFee = settings?.shippingFee ?? 0;
      const grandTotal = subtotal + shippingFee;

      return tx.order.create({
        data: {
          customerId: body.customerId,
          items: body.items,
          total: grandTotal,
          shippingFee,
          paymentMethod: body.paymentMethod ?? "manual",
          paymentStatus: body.paymentStatus ?? "PENDING",
          deliveryAddress: body.deliveryAddress,
          note: body.note ?? "",
          status: body.status ?? "PENDING",
        },
      });
    });

    return NextResponse.json({ ok: true, order });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not place order.";
    console.error(e);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
