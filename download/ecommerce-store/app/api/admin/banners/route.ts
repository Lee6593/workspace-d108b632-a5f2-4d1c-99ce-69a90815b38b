// POST /api/admin/banners        - create a banner
// (PUT/DELETE live in /api/admin/banners/[id])
// Design admin + master admin only.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { BANNER_PLACEMENTS } from "@/lib/db";

export async function POST(req: NextRequest) {
  const admin = await requireAdminApi("design");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const placement = String(body.placement ?? "");
    const title = String(body.title ?? "").trim();

    if (!BANNER_PLACEMENTS.some((p) => p.value === placement)) {
      return NextResponse.json({ error: "Choose a valid banner placement." }, { status: 400 });
    }
    if (title.length < 2) return NextResponse.json({ error: "Banner title is too short." }, { status: 400 });

    const banner = await db.banner.create({
      data: {
        placement,
        title,
        subtitle: String(body.subtitle ?? "").slice(0, 300),
        image: String(body.image ?? "").trim(),
        link: String(body.link ?? "").trim(),
        buttonText: String(body.buttonText ?? "").trim().slice(0, 50),
        enabled: body.enabled !== false,
        sortOrder: Number(body.sortOrder ?? 0) || 0,
      },
    });
    return NextResponse.json({ ok: true, banner });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not create the banner." }, { status: 500 });
  }
}
