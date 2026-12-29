// Checkout page. Customers must be logged in (customer login can be
// turned on/off in the admin panel). Shows the CHECKOUT_TOP banner if
// the admin placed one, then the order form.

import { redirect } from "next/navigation";
import { db, getSettings } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { getProvider } from "@/lib/payments";
import BannerBlock from "@/components/BannerBlock";
import CheckoutForm from "@/components/CheckoutForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [settings, user, banners] = await Promise.all([
    getSettings(),
    getSessionUser(),
    db.banner.findMany({
      where: { enabled: true, placement: "CHECKOUT_TOP" },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  if (!user) {
    if (!settings.customerLoginEnabled) {
      return (
        <div className="container">
          <div className="empty">
            <div className="big">🔒</div>
            <p>Customer accounts are currently disabled.</p>
            <p>Please check back later.</p>
          </div>
        </div>
      );
    }
    redirect("/login?next=/checkout");
  }

  const provider = getProvider(settings.paymentProvider);

  return (
    <div className="container">
      {banners.map((b) => (
        <BannerBlock key={b.id} banner={b} />
      ))}
      <div className="flex" style={{ justifyContent: "space-between" }}>
        <h1 className="section-title">Checkout</h1>
        <span className="muted" style={{ paddingTop: "34px" }}>
          Signed in as <b>{user.name}</b> · <Link href="/account">my orders</Link>
        </span>
      </div>
      <CheckoutForm
        paymentLabel={provider ? provider.label : "Manual"}
        shippingFee={settings.shippingFee ?? 0}
      />
    </div>
  );
}
