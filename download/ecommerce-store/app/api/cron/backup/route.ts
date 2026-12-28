// GET /api/cron/backup - daily full backup of the database as JSON.
//
// Vercel Cron calls this once a day (see vercel.json). It is protected
// by the CRON_SECRET env var: Vercel sends it automatically as
// "Authorization: Bearer <CRON_SECRET>".
//
// The backup contains every table. Customer phone/address and order
// delivery addresses stay ENCRYPTED inside the backup, so the file is
// safe to store. Keep a copy somewhere other than the database itself
// (S3, Google Drive, another repo) - that is your protection against
// data loss.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${process.env.CRON_SECRET ?? ""}`;
  if (!process.env.CRON_SECRET || auth !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [adminUsers, customers, products, banners, settings, orders, restockLogs] = await Promise.all([
    db.adminUser.findMany(),
    db.customer.findMany(),
    db.product.findMany(),
    db.banner.findMany(),
    db.siteSetting.findMany(),
    db.order.findMany(),
    db.restockLog.findMany(),
  ]);

  const backup = {
    generatedAt: new Date().toISOString(),
    note: "phone/address/deliveryAddress fields are AES-256-GCM encrypted; passwords are bcrypt hashes.",
    tables: { adminUsers, customers, products, banners, settings, orders, restockLogs },
  };

  return new NextResponse(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="monostore-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
