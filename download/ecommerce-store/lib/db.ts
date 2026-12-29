// Prisma client singleton - the open-source data layer that reads and
// writes the database. Import `db` from anywhere on the server.
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaC// Prisma client singleton - the open-source data layer that reads and
// writes the database. Import `db` from anywhere on the server.
//
// Uses the POOLED connection string at runtime (DATABASE_URL_POOLED)
// to avoid exhausting Prisma Postgres's small direct-connection limit.
// Falls back to DATABASE_URL if no pooled URL is provided.

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const runtimeUrl = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    datasources: runtimeUrl ? { db: { url: runtimeUrl } } : undefined,
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

// ---- shared types used across the app ----

export type ProductAttribute = {
  name: string;
  type: "text" | "number" | "select" | "color";
  value?: string;
  options?: string[];
};

export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  attrs: Record<string, string>;
};

export type OrderItemSnapshot = {
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  attrs: Record<string, string>;
};

// The single-row site settings table, created on first read.
export async function getSettings() {
  const existing = await db.siteSetting.findUnique({ where: { id: 1 } });
  if (existing) return existing;
  return db.siteSetting.create({
    data: {
      id: 1,
      shippingFee: 0,
    },
  });
}

// Read a product's attributes JSON as a typed list.
export function readAttributes(json: unknown): ProductAttribute[] {
  if (Array.isArray(json)) return json as ProductAttribute[];
  return [];
}

// Read a product's images JSON as a string list (first = main picture).
export function readImages(json: unknown): string[] {
  if (Array.isArray(json)) return (json as unknown[]).filter((i): i is string => typeof i === "string");
  return [];
}

// Read order items JSON as a typed list.
export function readOrderItems(json: unknown): OrderItemSnapshot[] {
  if (Array.isArray(json)) return json as OrderItemSnapshot[];
  return [];
}

export const BANNER_PLACEMENTS = [
  { value: "HOME_TOP", label: "Home - top hero banner" },
  { value: "HOME_MIDDLE", label: "Home - middle banner (below the product grid)" },
  { value: "HOME_BOTTOM", label: "Home - bottom banner (above the footer)" },
  { value: "CHECKOUT_TOP", label: "Checkout - top banner" },
] as const;lient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

// ---- shared types used across the app ----

export type ProductAttribute = {
  name: string;
  type: "text" | "number" | "select" | "color";
  value?: string;
  options?: string[];
};

export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  attrs: Record<string, string>;
};

export type OrderItemSnapshot = {
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  attrs: Record<string, string>;
};

// The single-row site settings table, created on first read.
export async function getSettings() {
  const existing = await db.siteSetting.findUnique({ where: { id: 1 } });
  if (existing) return existing;
  return db.siteSetting.create({
    data: {
      id: 1,
      shippingFee: 0,
    },
  });
}

// Read a product's attributes JSON as a typed list.
export function readAttributes(json: unknown): ProductAttribute[] {
  if (Array.isArray(json)) return json as ProductAttribute[];
  return [];
}

// Read a product's images JSON as a string list (first = main picture).
export function readImages(json: unknown): string[] {
  if (Array.isArray(json)) return (json as unknown[]).filter((i): i is string => typeof i === "string");
  return [];
}

// Read order items JSON as a typed list.
export function readOrderItems(json: unknown): OrderItemSnapshot[] {
  if (Array.isArray(json)) return json as OrderItemSnapshot[];
  return [];
}

export const BANNER_PLACEMENTS = [
  { value: "HOME_TOP", label: "Home - top hero banner" },
  { value: "HOME_MIDDLE", label: "Home - middle banner (below the product grid)" },
  { value: "HOME_BOTTOM", label: "Home - bottom banner (above the footer)" },
  { value: "CHECKOUT_TOP", label: "Checkout - top banner" },
] as const;
