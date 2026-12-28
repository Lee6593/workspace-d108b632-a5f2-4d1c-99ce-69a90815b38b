// POST /api/admin/login - admin (master or sub-admin) login.

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { ADMIN_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username ?? "").trim();
    const password = String(body.password ?? "");

    const admin = await db.adminUser.findUnique({ where: { username } });
    if (!admin || !admin.active || !(await bcrypt.compare(password, admin.passwordHash))) {
      return NextResponse.json({ error: "Wrong username or password." }, { status: 401 });
    }

    const token = await signSession({ sub: admin.id, type: "admin" });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
