"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  sortOrder: number;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadCategories() {
    const res = await fetch("/api/categories", { cache: "no-store" });
    const data = await res.json();
    if (Array.isArray(data)) setCategories(data);
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add category");
        return;
      }

      setName("");
      setSlug("");
      setDescription("");
      await loadCategories();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function deleteCategory(id: number) {
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadCategories();
    } else {
      setError("Failed to delete category");
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;

    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);

    // Assign new sortOrder based on position
    const updated = reordered.map((c, i) => ({ ...c, sortOrder: i }));

    setCategories(updated);

    // Persist all changed sortOrders
    await Promise.all(
      updated.map((c) =>
        fetch(`/api/categories/${c.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: c.sortOrder }),
        })
      )
    );

    await loadCategories();
  }

  async function saveSortOrder(id: number, value: number) {
    await fetch(`/api/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sortOrder: value }),
    });
    await loadCategories();
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Categories</h1>

      {error && (
        <div className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={addCategory} className="space-y-3 rounded border p-4">
        <h2 className="font-semibold">Add Category</h2>

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            className="rounded border px-3 py-2"
            placeholder="Name (e.g. Pokemon Singles)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            className="rounded border px-3 py-2"
            placeholder="Slug (e.g. pokemon-singles)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />
          <input
            className="rounded border px-3 py-2"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {loading ? "Adding..." : "Add Category"}
        </button>
      </form>

      <div className="rounded border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Name</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Description</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td className="p-3 text-gray-500" colSpan={5}>
                  No categories yet.
                </td>
              </tr>
            ) : (
              categories.map((cat, index) => (
                <tr key={cat.id} className="border-b">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => move(index, -1)}
                        disabled={index === 0}
                        className="rounded border px-2 py-1 disabled:opacity-30"
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => move(index, 1)}
                        disabled={index === categories.length - 1}
                        className="rounded border px-2 py-1 disabled:opacity-30"
                        title="Move down"
                      >
                        ↓
                      </button>
                      <input
                        type="number"
                        value={cat.sortOrder}
                        onChange={(e) => saveSortOrder(cat.id, Number(e.target.value))}
                        className="w-16 rounded border px-2 py-1"
                        title="Sort order (lower = earlier)"
                      />
                    </div>
                  </td>
                  <td className="p-3">{cat.name}</td>
                  <td className="p-3">{cat.slug}</td>
                  <td className="p-3">{cat.description || "-"}</td>
                  <td className="p-3">
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
