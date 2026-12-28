// PATCH  /api/admin/admins/[id] - reset password or activate/deactivate
// DELETE /api/admin/admins/[id] - remove a sub-admin (master only,
//                                 never yourself)

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const master = await requireAdminApi("admins");
  if (!master) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const id = Number(params.id);
    const body = await req.json();
    const target = await db.adminUser.findUnique({ where: { id } });
    if (!target) return NextResponse.json({ error: "Sub-admin not found." }, { status: 404 });

    const data: Record<string, unknown> = {};
    if (body.password !== undefined) {
      const password = String(body.password);
      if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
      data.passwordHash = await bcrypt.hash(password, 12);
    }
    if (body.active !== undefined) {
      if (target.id === master.id) {
        return NextResponse.json({ error: "You cannot deactivate yourself." }, { status: 400 });
      }
      data.active = Boolean(body.active);
    }
    if (Object.keys(data).length === 0) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });

    await db.adminUser.update({ where: { id }, data });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not update the sub-admin." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const master = await requireAdminApi("admins");
  if (!master) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const id = Number(params.id);
    if (id === master.id) return NextResponse.json({ error: "You cannot delete yourself." }, { status: 400 });
    await db.adminUser.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not delete the sub-admin." }, { status: 500 });
  }
}
