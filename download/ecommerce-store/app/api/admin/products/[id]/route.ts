// PUT    /api/admin/products/[id] - edit a product (name, price, pictures,
//                                       attributes, stock, active, category...)
// DELETE /api/admin/products/[id] - remove a product
// Product Control + master admin.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/config";
import { cleanAttributes, cleanImages } from "@/lib/productInput";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdminApi("products");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const id = Number(params.id);
    const body = await req.json();

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 2) return NextResponse.json({ error: "Product name is too short." }, { status: 400 });
      data.name = name;
    }
    if (body.slug !== undefined) {
      let slug = String(body.slug).trim() || slugify(String(body.name ?? existing.name));
      if (slug && slug !== existing.slug) {
        if (await db.product.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
      }
      data.slug = slug;
    }
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) return NextResponse.json({ error: "Enter a valid price." }, { status: 400 });
      data.price = price;
    }
    if (body.description !== undefined) data.description = String(body.description).slice(0, 5000);
    if (body.images !== undefined) data.images = cleanImages(body.images);
    if (body.attributes !== undefined) data.attributes = cleanAttributes(body.attributes);
    if (body.stock !== undefined) data.stock = Math.max(0, Math.floor(Number(body.stock)) || 0);
    if (body.lowStockThreshold !== undefined)
      data.lowStockThreshold = Math.max(0, Math.floor(Number(body.lowStockThreshold)) || 0);
    if (body.active !== undefined) data.active = Boolean(body.active);
    if (body.categoryId !== undefined) {
      data.categoryId = body.categoryId ? Number(body.categoryId) : null;
    }

    const product = await db.product.update({ where: { id }, data });
    return NextResponse.json({ ok: true, product });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not update the product." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdminApi("products");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const id = Number(params.id);
    await db.product.delete({ where: { id } }).catch(async () => {
      await db.product.update({ where: { id }, data: { active: false } });
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not delete the product." }, { status: 500 });
  }
}
