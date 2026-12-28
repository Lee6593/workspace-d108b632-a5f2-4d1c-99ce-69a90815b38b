// POST /api/orders - place an order (customer must be logged in).
//
// Security: prices and stock are always re-checked against the database,
// never trusted from the browser. The whole order runs in one database
// transaction, so stock is only taken if the order is created.

import { NextRequest, NextResponse } from "next/server";
import { db, getSettings, readImages, type OrderItemSnapshot } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { getProvider } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Please log in to place an order." }, { status: 401 });

    const settings = await getSettings();
    const body = await req.json();

    type IncomingItem = { productId: number; qty: number; attrs?: Record<string, string> };
    const incoming: IncomingItem[] = Array.isArray(body.items) ? body.items : [];
    if (incoming.length === 0) return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });

    const address = String(body.address ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const note = String(body.note ?? "").trim().slice(0, 500);
    if (address.length < 8) return NextResponse.json({ error: "Please enter your full delivery address." }, { status: 400 });

    const provider = getProvider(settings.paymentProvider);
    if (!provider) return NextResponse.json({ error: "Payment is not configured yet." }, { status: 500 });

    let createdId: number | null = null;

    await db.$transaction(async (tx) => {
      const snapshot: OrderItemSnapshot[] = [];
      let total = 0;

      for (const it of incoming) {
        const productId = Number(it.productId);
        const qty = Math.max(1, Math.floor(Number(it.qty) || 0));
        if (!Number.isInteger(productId)) throw new Error("Invalid cart item.");

        const p = await tx.product.findUnique({ where: { id: productId } });
        if (!p || !p.active) throw new Error("A product in your cart is no longer available.");
        if (p.stock < qty) throw new Error(`${p.name}: only ${p.stock} left in stock.`);

        await tx.product.update({ where: { id: p.id }, data: { stock: { decrement: qty } } });

        snapshot.push({
          productId: p.id,
          slug: p.slug,
          name: p.name,
          image: readImages(p.images)[0] ?? "",
          price: p.price,
          qty,
          attrs: it.attrs && typeof it.attrs === "object" ? it.attrs : {},
        });
        total += p.price * qty;
      }

      const order = await tx.order.create({
        data: {
          customerId: user.id,
          items: snapshot,
          total,
          deliveryAddress: encrypt(address),
          note,
          paymentMethod: provider.key,
          paymentStatus: "PENDING",
        },
      });
      createdId = order.id;
    });

    // Payment provider hook (manual = confirm as pending; a real provider
    // would return a redirect URL here - see lib/payments).
    await provider.createPayment({ orderId: createdId!, total: 0 });

    // remember the phone on the customer profile for next time
    if (phone) {
      await db.customer.update({ where: { id: user.id }, data: { phone: encrypt(phone) } });
    }

    return NextResponse.json({ ok: true, orderId: createdId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not place the order.";
    console.error(e);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
