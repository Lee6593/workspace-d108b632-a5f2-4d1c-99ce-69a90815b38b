// Cart page: the full cart listing plus totals and a prominent
// "Proceed to Checkout" button.

import CartView from "@/components/CartView";
import CartSummary from "@/components/CartSummary";

export default function CartPage() {
  return (
    <div className="container checkout-layout">
      <div>
        <h1 className="section-title">Your cart</h1>
        <div className="panel">
          <CartView editable />
        </div>
      </div>
      <CartSummary checkoutHref="/checkout" />
    </div>
  );
}
