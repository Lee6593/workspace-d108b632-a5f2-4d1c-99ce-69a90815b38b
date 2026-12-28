// POST /api/auth/login - customer login.

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db, getSettings } from "@/lib/db";
import { CUSTOMER_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const settings = await getSettings();
    if (!settings.customerLoginEnabled) {
      return NextResponse.json({ error: "Customer accounts are disabled." }, { status: 403 });
    }

    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    const customer = await db.customer.findUnique({ where: { email } });
    if (!customer || !(await bcrypt.compare(password, customer.passwordHash))) {
      return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
    }

    const token = await signSession({ sub: customer.id, type: "customer" });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(CUSTOMER_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
