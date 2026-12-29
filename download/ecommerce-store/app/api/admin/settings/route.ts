// PUT /api/admin/settings - master-only store settings:
// store name, customer login on/off, payment provider, shipping fee.

import { NextRequest, NextResponse } from "next/server";
import { db, getSettings } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { getProvider } from "@/lib/payments";

export async function PUT(req: NextRequest) {
  const admin = await requireAdminApi("settings");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.storeName !== undefined) {
      const storeName = String(body.storeName).trim();
      if (storeName.length < 2 || storeName.length > 40) {
        return NextResponse.json({ error: "Store name must be 2-40 characters." }, { status: 400 });
      }
      data.storeName = storeName;
    }
    if (body.customerLoginEnabled !== undefined) {
      data.customerLoginEnabled = Boolean(body.customerLoginEnabled);
    }
    if (body.paymentProvider !== undefined) {
      const key = String(body.paymentProvider);
      if (!getProvider(key)) return NextResponse.json({ error: "Unknown payment provider." }, { status: 400 });
      data.paymentProvider = key;
    }
    if (body.shippingFee !== undefined) {
      const fee = Number(body.shippingFee);
      if (!Number.isFinite(fee) || fee < 0) {
        return NextResponse.json({ error: "Shipping fee must be 0 or more." }, { status: 400 });
      }
      data.shippingFee = fee;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    await getSettings();
    const settings = await db.siteSetting.update({ where: { id: 1 }, data });
    return NextResponse.json({ ok: true, settings });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not save settings." }, { status: 500 });
  }
}
