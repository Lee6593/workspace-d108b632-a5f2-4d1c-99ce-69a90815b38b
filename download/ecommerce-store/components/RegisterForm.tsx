"use client";

// Customer registration form.

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed.");
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
      setBusy(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Create account</h1>
      <p className="sub">Track orders and check out in seconds.</p>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" value={form.name} onChange={set("name")} required minLength={2} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={form.email} onChange={set("email")} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password (min. 8 characters)</label>
          <input id="password" type="password" value={form.password} onChange={set("password")} required minLength={8} />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone (optional)</label>
          <input id="phone" type="tel" value={form.phone} onChange={set("phone")} placeholder="+65 9123 4567" />
        </div>
        <div className="field">
          <label htmlFor="address">Address (optional)</label>
          <textarea id="address" value={form.address} onChange={set("address")} placeholder="Street, city, postal code" />
        </div>
        <p className="muted" style={{ fontSize: "0.78rem", marginBottom: "12px" }}>
          Your phone and address are encrypted in our database and only used for deliveries.
        </p>
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-lg" type="submit" disabled={busy}>
          {busy ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-2 muted">
        Already have an account? <Link href="/login" style={{ textDecoration: "underline" }}>Log in</Link>
      </p>
    </div>
  );
}
