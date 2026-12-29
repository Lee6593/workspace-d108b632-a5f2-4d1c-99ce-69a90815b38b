"use client";

// =====================================================================
// PRODUCT FORM - create or edit a product.
//  - Pictures: one image URL per line (first = main picture).
//  - Attributes: add ANY attributes you like. Types:
//      text | number | select | color
//  - Category: choose which category this product belongs to.
// =====================================================================

import { useState } from "react";
import { useRouter } from "next/navigation";

type Attr = { name: string; type: "text" | "number" | "select" | "color"; value?: string; options?: string[] };

export type ProductFormInitial = {
  name: string;
  slug: string;
  price: number;
  description: string;
  images: string;
  attributes: Attr[];
  stock: number;
  lowStockThreshold: number;
  active: boolean;
  categoryId: number | null;
};

type CategoryOption = { id: number; name: string };

export default function ProductForm({
  productId,
  initial,
  categories = [],
}: {
  productId?: number;
  initial?: ProductFormInitial;
  categories?: CategoryOption[];
}) {
  const router = useRouter();
  const isNew = !productId;
  const [form, setForm] = useState<ProductFormInitial>(
    initial ?? {
      name: "",
      slug: "",
      price: 0,
      description: "",
      images: "",
      attributes: [],
      stock: 0,
      lowStockThreshold: 5,
      active: true,
      categoryId: null,
    }
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof ProductFormInitial, v: unknown) => setForm({ ...form, [k]: v });

  // ---- attribute editor helpers ----
  function addAttr() {
    set("attributes", [...form.attributes, { name: "", type: "text", value: "" }]);
  }
  function updateAttr(i: number, patch: Partial<Attr>) {
    const next = form.attributes.map((a, idx) => (idx === i ? { ...a, ...patch } : a));
    set("attributes", next);
  }
  function removeAttr(i: number) {
    set("attributes", form.attributes.filter((_, idx) => idx !== i));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(isNew ? "/api/admin/products" : `/api/admin/products/${productId}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save the product.");
      router.push("/admin/products");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the product.");
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this product? Products that appear in past orders are hidden instead.")) return;
    setBusy(true);
    await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={save}>
      <div className="panel">
        <h2>Basics</h2>
        <p className="panel-sub">Name, category, price and description.</p>
        <div className="form-grid">
          <div className="field">
            <label>Product name *</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="e.g. Umbreon VMAX - PSA 10" />
          </div>
          <div className="field">
            <label>URL slug (optional)</label>
            <input value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto-generated from the name" />
          </div>
          <div className="field">
            <label>Category</label>
            <select
              value={form.categoryId ?? ""}
              onChange={(e) => set("categoryId", e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Price *</label>
            <input type="number" step="0.01" min="0" value={form.price} onChange={(e) => set("price", Number(e.target.value))} required />
          </div>
          <div className="field">
            <label>Stock *</label>
            <input type="number" min="0" value={form.stock} onChange={(e) => set("stock", Number(e.target.value))} required />
          </div>
          <div className="field span-2">
            <label>Description</label>
            <textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Tell customers about this product..." />
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Pictures</h2>
        <p className="panel-sub">
          One image URL per line - the first picture is the product thumbnail. Upload your images to
          the <code>public/product/</code> folder of your GitHub repo, then use <code>/product/filename.jpg</code> here.
        </p>
        <textarea
          rows={4}
          value={form.images}
          onChange={(e) => set("images", e.target.value)}
          placeholder={"/product/sample-umbreon.svg\nhttps://example.com/extra-picture.jpg"}
        />
      </div>

      <div className="panel">
        <h2>Attributes</h2>
        <p className="panel-sub">
          Flexible attributes for this product. &quot;select&quot; attributes let the customer choose an
          option on the product page (comma-separate the choices); the others are shown as info chips.
        </p>

        {form.attributes.map((attr, i) => (
          <div className="attr-row" key={i}>
            <input
              value={attr.name}
              onChange={(e) => updateAttr(i, { name: e.target.value })}
              placeholder="Attribute name (e.g. Grade)"
            />
            <select value={attr.type} onChange={(e) => updateAttr(i, { type: e.target.value as Attr["type"] })}>
              <option value="text">text</option>
              <option value="number">number</option>
              <option value="select">select</option>
              <option value="color">color</option>
            </select>
            {attr.type === "select" ? (
              <input
                value={(attr.options ?? []).join(", ")}
                onChange={(e) => updateAttr(i, { options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
                placeholder="Option 1, Option 2, Option 3"
              />
            ) : (
              <input
                value={attr.value ?? ""}
                onChange={(e) => updateAttr(i, { value: e.target.value })}
                placeholder={attr.type === "color" ? "#7c5cff" : "Value (e.g. Evolving Skies)"}
              />
            )}
            <button type="button" className="icon-btn" onClick={() => removeAttr(i)} aria-label="Remove attribute">
              ✕
            </button>
          </div>
        ))}

        <button type="button" className="btn btn-outline btn-sm" onClick={addAttr}>
          ➕ Add attribute
        </button>
      </div>

      <div className="panel">
        <h2>Availability</h2>
        <div className="form-grid">
          <div className="field">
            <label>Low-stock threshold</label>
            <input
              type="number"
              min="0"
              value={form.lowStockThreshold}
              onChange={(e) => set("lowStockThreshold", Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>Visible on storefront</label>
            <select value={form.active ? "yes" : "no"} onChange={(e) => set("active", e.target.value === "yes")}>
              <option value="yes">Yes - live</option>
              <option value="no">No - hidden</option>
            </select>
          </div>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}
      <div className="flex">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Saving..." : isNew ? "Create product" : "Save changes"}
        </button>
        <a className="btn btn-outline" href="/admin/products">
          Cancel
        </a>
        {!isNew && (
          <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
