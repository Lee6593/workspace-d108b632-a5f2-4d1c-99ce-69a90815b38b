// The default provider: no online payment yet. Orders are accepted
// immediately and marked as "pay on delivery / arrange transfer".
import type { PaymentIntentInput, PaymentResult, PaymentProvider } from "./index";

export const manualProvider: PaymentProvider = {
  key: "manual",
  label: "Manual (pay on delivery / bank transfer)",
  async createPayment(intent: PaymentIntentInput): Promise<PaymentResult> {
    // A real provider would create a payment session here and return
    // a redirectUrl. Manual simply confirms the order as pending.
    return {
      ok: true,
      paymentStatus: "PENDING",
      message: `Order #${intent.orderId} received. We will contact you to arrange payment.`,
    };
  },
};
