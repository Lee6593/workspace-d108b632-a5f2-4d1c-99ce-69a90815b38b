"use client";

// Checkout form: cart listing on the left (picture left / x qty right),
// delivery details + order summary on the right, and one big
// "Place Order" button.

import { useState } from "react";
import { useRouter } from "next/navigation";
import CartView from "./CartView";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/config";

export default function CheckoutForm({
  paymentLabel,
  shippingFee = 0,
}: {
  paymentLabel: string;
  shippingFee?: number;
}) {
  const { items, total, clear } = useCart();
  const router = useRouter();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const grandTotal = total + shippingFee;

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (items.length === 0) return setError("Your cart is empty.");
    if (address.trim().length < 8) return setError("Please enter your full delivery address.");

    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, qty: i.qty, attrs: i.attrs })),
          address: address.trim(),
          phone: phone.trim(),
          note: note.trim(),
          total: grandTotal,
          shippingFee,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place the order.");
      clear();
      router.push(`/order/${data.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place the order.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={placeOrder} className="checkout-layout">
      <div>
        <h2 className="section-title">Your order</h2>
        <div className="panel">
          <CartView editable={false} />
        </div>
      </div>

      <div className="cart-summary">
        <h2 className="section-title">Delivery details</h2>

        <div className="field">
          <label htmlFor="address">Delivery address *</label>
          <textarea
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, unit, city, postal code, country"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone (optional)</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+65 9123 4567"
          />
        </div>
        <div className="field">
          <label htmlFor="note">Order note (optional)</label>
          <input
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. deliver after 6pm"
          />
        </div>

        <div className="summary-line">
          <span>Payment</span>
          <span className="muted">{paymentLabel}</span>
        </div>
        <div className="summary-line">
          <span>Subtotal</span>
          <span>{formatPrice(total)}</span>
        </div>
        <div className="summary-line">
          <span>Shipping</span>
          <span>{shippingFee > 0 ? formatPrice(shippingFee) : "Free"}</span>
        </div>
        <div className="summary-line total">
          <span>Total</span>
          <span>{formatPrice(grandTotal)}</span>
        </div>

        {error && <p className="form-error">{error}</p>}

        <button className="btn btn-lg mt-2" type="submit" disabled={busy || items.length === 0}>
          {busy ? "Placing order..." : "Checkout"}
        </button>
      </div>
    </form>
  );
}
