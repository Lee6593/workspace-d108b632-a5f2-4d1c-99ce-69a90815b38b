import type { Metadata } from "next";
import "./globals.css";
import { getSettings } from "@/lib/db";

// The whole site renders per-request so products, banners and theme
// changes made in the admin panel appear after a reload.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await getSettings();
    return { title: settings.storeName, description: `${settings.storeName} online store` };
  } catch {
    return { title: "Store" };
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let theme = "white";
  try {
    const settings = await getSettings();
    theme = settings.theme === "black" ? "black" : "white";
  } catch {
    // database not reachable yet - fall back to the default theme
  }
  return (
    <html lang="en" data-theme={theme}>
      <body>{children}</body>
    </html>
  );
}
