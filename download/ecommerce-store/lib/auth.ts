// =====================================================================
// AUTHENTICATION (JWT sessions in httpOnly cookies)
// ---------------------------------------------------------------------
// Two separate cookies keep customers and staff apart:
//   shop_session  -> customers (storefront)
//   admin_session  -> admins    (admin panel)
// Passwords are hashed with bcrypt and never stored or returned.
// =====================================================================

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { db } from "./db";
import { canAccess, type AdminPageKey } from "./roles";

export const CUSTOMER_COOKIE = "shop_session";
export const ADMIN_COOKIE = "admin_session";

const SESSION_HOURS = 24 * 7; // one week

function secretKey() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) {
    throw new Error("JWT_SECRET is missing or too short (use a long random string).");
  }
  return new TextEncoder().encode(s);
}

export async function signSession(payload: Record<string, unknown>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secretKey());
}

async function verifyToken<T extends Record<string, unknown>>(token: string): Promise<T | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload as T;
  } catch {
    return null;
  }
}

// -------------------- customers --------------------

export type SessionCustomer = { id: number; email: string; name: string };

export async function getSessionUser(): Promise<SessionCustomer | null> {
  const token = cookies().get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyToken<{ sub: number; type: string }>(token);
  if (!payload || payload.type !== "customer") return null;
  const user = await db.customer.findUnique({
    where: { id: Number(payload.sub) },
    select: { id: true, email: true, name: true },
  });
  return user;
}

// -------------------- admins --------------------

export type SessionAdmin = { id: number; username: string; role: Role };

export async function getAdminUser(): Promise<SessionAdmin | null> {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyToken<{ sub: number; type: string }>(token);
  if (!payload || payload.type !== "admin") return null;
  const admin = await db.adminUser.findUnique({
    where: { id: Number(payload.sub), active: true },
    select: { id: true, username: true, role: true },
  });
  return admin;
}

/** Page guard: redirect to /admin/login unless the admin may open this page. */
export async function requireAdminPage(page: AdminPageKey): Promise<SessionAdmin> {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  if (!canAccess(admin.role, page)) redirect("/admin"); // wrong role -> their own dashboard
  return admin;
}

/** API guard: returns null when the caller is not an allowed admin. */
export async function requireAdminApi(page: AdminPageKey): Promise<SessionAdmin | null> {
  const admin = await getAdminUser();
  if (!admin || !canAccess(admin.role, page)) return null;
  return admin;
}

/** Cookie options shared by login/logout responses. */
export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  };
}
