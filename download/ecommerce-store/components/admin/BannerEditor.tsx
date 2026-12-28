"use client";

// Create / edit / delete one banner. Passing no `banner` prop gives you
// the "new banner" form. The admin chooses the banner PLACEMENT and
// the DETAILS inside it (title, subtitle, picture, button, link).

import { useState } from "react";
import { useRouter } from "next/navigation";

type BannerData = {
  id: number;
  placement: string;
  enabled: boolean;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  buttonText: string;
  sortOrder: number;
};

const PLACEMENTS = [
  { value: "HOME_TOP", label: "Home - top hero" },
  { value: "HOME_MIDDLE", label: "Home - middle (below products)" },
  { value: "HOME_BOTTOM", label: "Home - bottom (above footer)" },
  { value: "CHECKOUT_TOP", label: "Checkout - top" },
];

const EMPTY = {
  placement: "HOME_TOP",
  enabled: true,
  title: "",
  subtitle: "",
  image: "",
  link: "",
  buttonText: "",
  sortOrder: 0,
};

export default function BannerEditor({ banner }: { banner?: BannerData }) {
  const router = useRouter();
  const isNew = !banner;
  const [form, setForm] = useState<BannerData | typeof EMPTY>(banner ?? EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string, v: string | boolean | number) => setForm({ ...form, [k]: v });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(isNew ? "/api/admin/banners" : `/api/admin/banners/${banner!.id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save the banner.");
      if (isNew) setForm({ ...EMPTY });
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the banner.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this banner?")) return;
    setBusy(true);
    await fetch(`/api/admin/banners/${banner!.id}`, { method: "DELETE" });
    router.refresh();
    setBusy(false);
  }

  async function toggleEnabled() {
    if (isNew) return set("enabled", !form.enabled);
    setBusy(true);
    await fetch(`/api/admin/banners/${banner!.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !form.enabled }),
    });
    setForm({ ...form, enabled: !form.enabled });
    router.refresh();
    setBusy(false);
  }

  return (
    <form onSubmit={save} className="panel" style={isNew ? { border: "1px dashed var(--border)" } : undefined}>
      <div className="flex" style={{ justifyContent: "space-between" }}>
        <h2>{isNew ? "New banner" : `Banner #${banner!.id}`}</h2>
        <button type="button" className={`badge ${form.enabled ? "low" : "out"}`} onClick={toggleEnabled} style={{ cursor: "pointer", background: "transparent" }}>
          {form.enabled ? "VISIBLE" : "HIDDEN"}
        </button>
      </div>

      <div className="form-grid mt-2">
        <div className="field">
          <label>Placement (where it appears)</label>
          <select value={form.placement} onChange={(e) => set("placement", e.target.value)}>
            {PLACEMENTS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Sort order (smaller = first)</label>
          <input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} />
        </div>
        <div className="field span-2">
          <label>Title</label>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} required placeholder="e.g. Summer sale is live" />
        </div>
        <div className="field span-2">
          <label>Subtitle</label>
          <input value={form.subtitle} onChange={(e) => set("subtitle", e.target.value)} placeholder="e.g. Up to 30% off graded cards" />
        </div>
        <div className="field span-2">
          <label>Banner picture URL (optional - leave empty for a gradient)</label>
          <input value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="/product/my-banner.jpg or https://..." />
        </div>
        <div className="field">
          <label>Button text</label>
          <input value={form.buttonText} onChange={(e) => set("buttonText", e.target.value)} placeholder="Shop now" />
        </div>
        <div className="field">
          <label>Button link</label>
          <input value={form.link} onChange={(e) => set("link", e.target.value)} placeholder="/#products" />
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}
      <div className="flex">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Saving..." : isNew ? "Create banner" : "Save changes"}
        </button>
        {!isNew && (
          <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
