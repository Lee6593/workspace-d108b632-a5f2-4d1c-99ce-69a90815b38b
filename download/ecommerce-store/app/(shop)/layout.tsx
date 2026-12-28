// Storefront layout: header (with cart button), page content, footer.
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/CartProvider";
import { getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <CartProvider>
      <Header storeName={settings.storeName} loginEnabled={settings.customerLoginEnabled} />
      <main>{children}</main>
      <Footer storeName={settings.storeName} />
    </CartProvider>
  );
}
