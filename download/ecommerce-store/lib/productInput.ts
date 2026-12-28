// Shared input cleaning for product create/update (used by the admin API).

import type { ProductAttribute } from "./db";

export function cleanAttributes(raw: unknown): ProductAttribute[] {
  if (!Array.isArray(raw)) return [];
  const out: ProductAttribute[] = [];
  for (const a of raw) {
    const attr = a as Partial<ProductAttribute>;
    const name = String(attr.name ?? "").trim();
    const type = ["text", "number", "select", "color"].includes(String(attr.type))
      ? (String(attr.type) as ProductAttribute["type"])
      : "text";
    if (!name) continue;
    if (type === "select") {
      const options = Array.isArray(attr.options)
        ? attr.options.map((o) => String(o).trim()).filter(Boolean)
        : String(attr.options ?? "").split(",").map((o) => o.trim()).filter(Boolean);
      out.push({ name, type, options });
    } else {
      out.push({ name, type, value: attr.value !== undefined ? String(attr.value) : "" });
    }
  }
  return out;
}

export function cleanImages(raw: unknown): string[] {
  const list = Array.isArray(raw) ? raw : String(raw ?? "").split("\n");
  return list.map((s) => String(s).trim()).filter(Boolean).slice(0, 10);
}
