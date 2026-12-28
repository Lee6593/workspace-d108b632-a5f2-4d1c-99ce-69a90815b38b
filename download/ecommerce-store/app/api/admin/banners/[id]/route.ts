// PUT    /api/admin/banners/[id] - update banner details / placement
// DELETE /api/admin/banners/[id] - remove a banner
// Design admin + master admin only.

import { NextRequest, NextResponse } from "next/server";
import { db, BANNER_PLACEMENTS } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdminApi("design");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const id = Number(params.id);
    const body = await req.json();

    const data: Record<string, unknown> = {};
    if (body.placement !== undefined) {
      if (!BANNER_PLACEMENTS.some((p) => p.value === body.placement)) {
        return NextResponse.json({ error: "Invalid placement." }, { status: 400 });
      }
      data.placement = body.placement;
    }
    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (title.length < 2) return NextResponse.json({ error: "Banner title is too short." }, { status: 400 });
      data.title = title;
    }
    if (body.subtitle !== undefined) data.subtitle = String(body.subtitle).slice(0, 300);
    if (body.image !== undefined) data.image = String(body.image).trim();
    if (body.link !== undefined) data.link = String(body.link).trim();
    if (body.buttonText !== undefined) data.buttonText = String(body.buttonText).trim().slice(0, 50);
    if (body.enabled !== undefined) data.enabled = Boolean(body.enabled);
    if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder) || 0;

    const banner = await db.banner.update({ where: { id }, data });
    return NextResponse.json({ ok: true, banner });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not update the banner." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdminApi("design");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    await db.banner.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not delete the banner." }, { status: 500 });
  }
}
