// =====================================================================
// PAYMENT PROVIDER ABSTRACTION
// ---------------------------------------------------------------------
// Payment is NOT connected yet - checkout uses the "manual" provider
// (pay on delivery / bank transfer, marked PENDING).
//
// To connect a real provider LATER (Stripe, PayPal, ...):
//   1. npm install stripe
//   2. Create lib/payments/stripe.ts implementing PaymentProvider.
//   3. Register it in PROVIDERS below.
//   4. Select it in Admin -> Store Settings.
// Nothing else in the store has to change - checkout, orders and the
// database stay exactly the same.
// =====================================================================

export type PaymentIntentInput = {
  orderId: number;
  total: number;
  currency?: string;
};

export type PaymentResult = {
  ok: boolean;
  paymentStatus: string; // PENDING | PAID | FAILED | ...
  message?: string;
  redirectUrl?: string; // if the customer must be sent to a payment page
};

export interface PaymentProvider {
  key: string;
  label: string; // shown in the admin settings dropdown
  /** Called once when the order is placed. */
  createPayment(intent: PaymentIntentInput): Promise<PaymentResult>;
}

import { manualProvider } from "./manual";

const PROVIDERS: Record<string, PaymentProvider> = {
  manual: manualProvider,
  // Example - after you write lib/payments/stripe.ts:
  // stripe: stripeProvider,
};

export function getProvider(key: string): PaymentProvider | null {
  return PROVIDERS[key] ?? null;
}

export function listProviders(): { key: string; label: string }[] {
  return Object.values(PROVIDERS).map((p) => ({ key: p.key, label: p.label }));
}
