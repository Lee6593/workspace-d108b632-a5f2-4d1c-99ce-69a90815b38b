// POST /api/auth/register - create a customer account.
// Password is hashed with bcrypt; phone/address encrypted (AES-256-GCM).

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db, getSettings } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { CUSTOMER_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const settings = await getSettings();
    if (!settings.customerLoginEnabled) {
      return NextResponse.json({ error: "Customer accounts are disabled." }, { status: 403 });
    }

    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const phone = String(body.phone ?? "").trim();
    const address = String(body.address ?? "").trim();

    if (name.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

    const existing = await db.customer.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });

    const passwordHash = await bcrypt.hash(password, 12);
    const customer = await db.customer.create({
      data: {
        name,
        email,
        passwordHash,
        phone: phone ? encrypt(phone) : null,
        address: address ? encrypt(address) : null,
      },
    });

    const token = await signSession({ sub: customer.id, type: "customer" });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(CUSTOMER_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not create the account." }, { status: 500 });
  }
}
