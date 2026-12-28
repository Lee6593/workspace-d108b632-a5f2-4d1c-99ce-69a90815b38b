"use client";

// Storefront header: logo, links, customer account state and the
// always-visible cart button with a live item counter.

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "./CartProvider";

type Me = { id: number; name: string } | null;

export default function Header({ storeName, loginEnabled }: { storeName: string; loginEnabled: boolean }) {
  const { count } = useCart();
  const [me, setMe] = useState<Me>(null);
  const [ready, setReady] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setMe(d.user ?? null))
      .catch(() => setMe(null))
      .finally(() => setReady(true));
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="shop-header">
      <div className="container">
        <Link href="/" className="shop-logo">
          {storeName}
        </Link>
        <nav className="shop-nav">
          <Link href="/#products">Products</Link>
          {loginEnabled &&
            (ready && me ? (
              <>
                <Link href="/account">Hi, {me.name.split(" ")[0]}</Link>
                <button className="btn btn-outline btn-sm" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login">Login</Link>
                <Link href="/register" className="btn btn-sm">
                  Sign up
                </Link>
              </>
            ))}
          <Link href="/cart" className="cart-link" aria-label="Cart">
            🛒 Cart
            <span className="cart-count">{count}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
