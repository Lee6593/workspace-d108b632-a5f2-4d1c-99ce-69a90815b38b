// POST /api/admin/products - add a new product (with pictures and
// attributes). Product Control + master admin.
// The product appears on the storefront after the next reload.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/config";
import { cleanAttributes, cleanImages } from "@/lib/productInput";

export async function POST(req: NextRequest) {
  const admin = await requireAdminApi("products");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const price = Number(body.price);
    if (name.length < 2) return NextResponse.json({ error: "Product name is too short." }, { status: 400 });
    if (!Number.isFinite(price) || price < 0) return NextResponse.json({ error: "Enter a valid price." }, { status: 400 });

    // unique slug
    let slug = String(body.slug ?? "").trim() || slugify(name);
    if (!slug) slug = `product-${Date.now()}`;
    if (await db.product.findUnique({ where: { slug } })) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const product = await db.product.create({
      data: {
        name,
        slug,
        price,
        description: String(body.description ?? "").slice(0, 5000),
        images: cleanImages(body.images),
        attributes: cleanAttributes(body.attributes),
        stock: Math.max(0, Math.floor(Number(body.stock ?? 0)) || 0),
        lowStockThreshold: Math.max(0, Math.floor(Number(body.lowStockThreshold ?? 5)) || 0),
        active: body.active !== false,
      },
    });
    return NextResponse.json({ ok: true, product });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not create the product." }, { status: 500 });
  }
}
