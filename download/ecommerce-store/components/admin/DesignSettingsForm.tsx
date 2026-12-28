"use client";

// Theme + product grid settings. The admin chooses the background
// colour (black / white) and how many products per row (2 / 4).

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DesignSettingsForm({
  initialTheme,
  initialColumns,
}: {
  initialTheme: "black" | "white";
  initialColumns: 2 | 4;
}) {
  const router = useRouter();
  const [theme, setTheme] = useState<"black" | "white">(initialTheme);
  const [columns, setColumns] = useState<2 | 4>(initialColumns);
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");

  async function save() {
    setBusy(true);
    setOk("");
    try {
      const res = await fetch("/api/admin/design", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme, productColumns: columns }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setOk("Saved! Reload the storefront to see the new look.");
      router.refresh();
    } catch (e) {
      setOk("");
      alert(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h2>Storefront look</h2>
      <p className="panel-sub">Background colour and product grid layout.</p>

      <h3 style={{ fontSize: "0.95rem", marginBottom: "10px" }}>Background colour</h3>
      <div className="pill-group mb-2">
        <button
          type="button"
          className={`pill${theme === "white" ? " active" : ""}`}
          onClick={() => setTheme("white")}
        >
          <span className="swatch" style={{ background: "#fff" }} />
          <span>
            <b>White</b>
            <span>Clean, light storefront</span>
          </span>
        </button>
        <button
          type="button"
          className={`pill${theme === "black" ? " active" : ""}`}
          onClick={() => setTheme("black")}
        >
          <span className="swatch" style={{ background: "#0a0a0a" }} />
          <span>
            <b>Black</b>
            <span>Dark, premium storefront</span>
          </span>
        </button>
      </div>

      <h3 style={{ fontSize: "0.95rem", margin: "18px 0 10px" }}>Products per row</h3>
      <div className="pill-group mb-2">
        <button
          type="button"
          className={`pill${columns === 2 ? " active" : ""}`}
          onClick={() => setColumns(2)}
        >
          <span>
            <b>2 per row</b>
            <span>Large products, more detail</span>
          </span>
        </button>
        <button
          type="button"
          className={`pill${columns === 4 ? " active" : ""}`}
          onClick={() => setColumns(4)}
        >
          <span>
            <b>4 per row</b>
            <span>Compact browsing grid</span>
          </span>
        </button>
      </div>

      {ok && <p className="form-ok">{ok}</p>}
      <button className="btn" onClick={save} disabled={busy}>
        {busy ? "Saving..." : "Save design"}
      </button>
    </div>
  );
}
