import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdminApi("customers");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const id = Number(params.id);
    if (Number.isNaN(id)) {
      return NextResponse.json({ error: "Invalid customer id" }, { status: 400 });
    }

    const customer = await db.customer.findUnique({ where: { id } });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    await db.customer.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("DELETE customer error:", e);
    if (e?.code === "P2003") {
      return NextResponse.json(
        { error: "This customer has orders and cannot be deleted." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Could not delete customer" }, { status: 500 });
  }
}
