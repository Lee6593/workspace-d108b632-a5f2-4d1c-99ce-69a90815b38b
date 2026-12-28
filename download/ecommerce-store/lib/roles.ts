// =====================================================================
// ROLES & PERMISSIONS
// ---------------------------------------------------------------------
// The master admin (you) sees everything. Sub-admins only see the
// pages that belong to their job, both in the sidebar and on the
// server (page guards + API guards), so opening a URL by hand will
// not work either.
// =====================================================================

import type { Role } from "@prisma/client";

export type AdminPageKey =
  | "dashboard"
  | "design" // theme + banners + grid columns
  | "products" // products, pictures, attributes
  | "categories" // product categories
  | "inventory" // stock levels + thresholds
  | "restock" // low-stock alerts + restock records
  | "delivery" // orders + delivery status
  | "customers" // customer list
  | "admins" // create sub-admin user ids & passwords
  | "settings"; // store name, customer login, payment provider

export const ROLE_LABELS: Record<Role, string> = {
  MASTER_ADMIN: "Master Admin",
  DESIGN_ADMIN: "Design Admin",
  INVENTORY_ADMIN: "Inventory Admin",
  PRODUCT_ADMIN: "Product Control",
  DELIVERY_ADMIN: "Delivery Control",
  RESTOCK_ADMIN: "Restock Control",
};

/** Which admin pages each role may open. MASTER_ADMIN always has all. */
export const ROLE_PAGES: Record<Role, AdminPageKey[]> = {
  MASTER_ADMIN: [
    "dashboard",
    "design",
    "products",
    "categories",
    "inventory",
    "restock",
    "delivery",
    "customers",
    "admins",
    "settings",
  ],
  DESIGN_ADMIN: ["dashboard", "design"],
  PRODUCT_ADMIN: ["dashboard", "products", "categories"],
  INVENTORY_ADMIN: ["dashboard", "inventory"],
  RESTOCK_ADMIN: ["dashboard", "restock"],
  DELIVERY_ADMIN: ["dashboard", "delivery", "customers"],
};

export function canAccess(role: Role, page: AdminPageKey): boolean {
  if (role === "MASTER_ADMIN") return true;
  return ROLE_PAGES[role]?.includes(page) ?? false;
}

export const ADMIN_PAGES: { key: AdminPageKey; href: string; label: string; icon: string }[] = [
  { key: "dashboard", href: "/admin", label: "Dashboard", icon: "▦" },
  { key: "design", href: "/admin/design", label: "Design & Banners", icon: "◑" },
  { key: "products", href: "/admin/products", label: "Products", icon: "▣" },
  { key: "categories", href: "/admin/categories", label: "Categories", icon: "📂" },
  { key: "inventory", href: "/admin/inventory", label: "Inventory", icon: "≡" },
  { key: "restock", href: "/admin/restock", label: "Restock", icon: "↺" },
  { key: "delivery", href: "/admin/delivery", label: "Delivery", icon: "✈" },
  { key: "customers", href: "/admin/customers", label: "Customers", icon: "☺" },
  { key: "admins", href: "/admin/admins", label: "Sub-Admins", icon: "⚿" },
  { key: "settings", href: "/admin/settings", label: "Store Settings", icon: "⚙" },
];
