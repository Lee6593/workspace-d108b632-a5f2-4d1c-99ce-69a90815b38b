// POST /api/admin/admins - master admin creates sub-admin user ids.
// PATCH /api/admin/admins/[id] (in [id]/route.ts) handles password
// resets / activate / deactivate / delete.

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import type { Role } from "@prisma/client";

const ROLES: Role[] = [
  "DESIGN_ADMIN",
  "INVENTORY_ADMIN",
  "PRODUCT_ADMIN",
  "DELIVERY_ADMIN",
  "RESTOCK_ADMIN",
];

export async function POST(req: NextRequest) {
  const admin = await requireAdminApi("admins");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const username = String(body.username ?? "").trim().toLowerCase().replace(/\s+/g, "");
    const password = String(body.password ?? "");
    const role = String(body.role ?? "") as Role;

    if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
      return NextResponse.json(
        { error: "Username must be 3-30 characters (letters, numbers, . _ -)." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }
    if (!ROLES.includes(role)) {
      return NextResponse.json({ error: "Choose a valid sub-admin role." }, { status: 400 });
    }

    if (await db.adminUser.findUnique({ where: { username } })) {
      return NextResponse.json({ error: "That username already exists." }, { status: 409 });
    }

    const created = await db.adminUser.create({
      data: { username, passwordHash: await bcrypt.hash(password, 12), role, active: true },
      select: { id: true, username: true, role: true, active: true, createdAt: true },
    });
    return NextResponse.json({ ok: true, admin: created });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not create the sub-admin." }, { status: 500 });
  }
}
