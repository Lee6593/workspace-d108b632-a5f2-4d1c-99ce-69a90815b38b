// Storefront footer.
import Link from "next/link";

export default function Footer({ storeName }: { storeName: string }) {
  return (
    <footer className="shop-footer">
      <div className="container">
        <span>
          © {new Date().getFullYear()} {storeName}. All rights reserved.
        </span>
        <span className="flex">
          <Link href="/#products">Products</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/account">My orders</Link>
        </span>
      </div>
    </footer>
  );
}
