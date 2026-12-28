// PUT /api/admin/design - theme (black/white) + products per row (2/4).
// Only the DESIGN admin and the master admin may change these.

import { NextRequest, NextResponse } from "next/server";
import { db, getSettings } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";

export async function PUT(req: NextRequest) {
  const admin = await requireAdminApi("design");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const data: { theme?: string; productColumns?: number } = {};

    if (body.theme === "black" || body.theme === "white") data.theme = body.theme;
    if (body.productColumns === 2 || body.productColumns === 4) data.productColumns = body.productColumns;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    await getSettings(); // make sure the settings row exists
    const settings = await db.siteSetting.update({ where: { id: 1 }, data });
    return NextResponse.json({ ok: true, settings });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not save design settings." }, { status: 500 });
  }
}
