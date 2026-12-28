// =====================================================================
// SEED SCRIPT - creates the master admin, store settings, demo banners
// and demo products so the site works right after the first deploy.
//
// Run it with:   npm run seed
// It reads the master admin username/password from .env
// (MASTER_ADMIN_USERNAME / MASTER_ADMIN_PASSWORD).
// Safe to re-run: it will not duplicate existing data.
// =====================================================================

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

type Attr = { name: string; type: string; value?: string; options?: string[] };

async function main() {
  // ---- 1. Site settings (single row, id = 1) ----
  const settings = await db.siteSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      storeName: "MonoStore",
      theme: "white",
      productColumns: 4,
      customerLoginEnabled: true,
      paymentProvider: "manual",
    },
  });
  console.log(`Site settings ready (theme: ${settings.theme}).`);

  // ---- 2. Master admin (YOU) ----
  const username = process.env.MASTER_ADMIN_USERNAME || "admin";
  const password = process.env.MASTER_ADMIN_PASSWORD || "admin12345";
  const passwordHash = await bcrypt.hash(password, 12);

  await db.adminUser.upsert({
    where: { username },
    update: { role: "MASTER_ADMIN", active: true },
    create: { username, passwordHash, role: "MASTER_ADMIN", active: true },
  });
  console.log(`Master admin ready -> username: "${username}"`);

  // ---- 3. Demo banners (one per placement) ----
  const bannerCount = await db.banner.count();
  if (bannerCount === 0) {
    await db.banner.createMany({
      data: [
        {
          placement: "HOME_TOP",
          title: "New arrivals every week",
          subtitle: "Graded collectibles, verified and shipped worldwide.",
          buttonText: "Shop now",
          link: "#products",
          sortOrder: 0,
        },
        {
          placement: "HOME_MIDDLE",
          title: "Members get early access",
          subtitle: "Create an account and be first in line for new drops.",
          buttonText: "Sign up",
          link: "/register",
          sortOrder: 0,
        },
        {
          placement: "HOME_BOTTOM",
          title: "Free shipping over $150",
          subtitle: "On all orders, all the time.",
          buttonText: "Start shopping",
          link: "#products",
          sortOrder: 0,
        },
        {
          placement: "CHECKOUT_TOP",
          title: "Almost yours!",
          subtitle: "Check your order and confirm below.",
          buttonText: "",
          link: "",
          sortOrder: 0,
        },
      ],
    });
    console.log("Demo banners ready.");
  }

  // ---- 4. Demo products with different attribute types ----
  const productCount = await db.product.count();
  if (productCount === 0) {
    const demo = [
      {
        slug: "umbreon-vmax-psa10",
        name: "Umbreon VMAX - PSA 10",
        description:
          "Umbreon VMAX from the Evolving Skies set, graded PSA 10 Gem Mint. Stored in a protective sleeve, shipped insured.",
        price: 899.0,
        images: ["/product/sample-umbreon.svg"],
        attributes: [
          { name: "Grade", type: "select", options: ["PSA 10"] },
          { name: "Set", type: "text", value: "Evolving Skies" },
          { name: "Card No.", type: "text", value: "215/203" },
          { name: "Rarity", type: "select", options: ["Secret Rare"] },
        ] as Attr[],
        stock: 2,
        lowStockThreshold: 2,
      },
      {
        slug: "charizard-base-psa9",
        name: "Charizard Base Set - PSA 9",
        description:
          "The classic 1999 Base Set Charizard, graded PSA 9 Mint. A centrepiece for any collection.",
        price: 1450.0,
        images: ["/product/sample-charizard.svg"],
        attributes: [
          { name: "Grade", type: "select", options: ["PSA 9"] },
          { name: "Set", type: "text", value: "Base Set" },
          { name: "Year", type: "number", value: "1999" },
          { name: "Language", type: "select", options: ["English", "Japanese"] },
        ] as Attr[],
        stock: 1,
        lowStockThreshold: 2,
      },
      {
        slug: "pikachu-promo-mint",
        name: "Pikachu Promo - Ungraded",
        description:
          "Pikachu promo card in near-mint condition. A great entry piece for new collectors.",
        price: 39.5,
        images: ["/product/sample-pikachu.svg"],
        attributes: [
          { name: "Condition", type: "select", options: ["Near Mint", "Lightly Played"] },
          { name: "Sleeve", type: "select", options: ["Yes", "No"] },
        ] as Attr[],
        stock: 14,
        lowStockThreshold: 5,
      },
      {
        slug: "sylveon-v-alt-art",
        name: "Sylveon V - Alt Art",
        description:
          "Sylveon V alternative artwork from Evolving Skies. Ungraded, centered and sharp.",
        price: 210.0,
        images: ["/product/sample-sylveon.svg"],
        attributes: [
          { name: "Condition", type: "select", options: ["NM", "LP", "MP"] },
          { name: "1st Edition", type: "select", options: ["No"] },
        ] as Attr[],
        stock: 6,
        lowStockThreshold: 3,
      },
      {
        slug: "booster-pack-evolving",
        name: "Booster Pack - Evolving Skies",
        description: "Sealed Evolving Skies booster pack. Chance at Umbreon VMAX alt art!",
        price: 12.9,
        images: ["/product/sample-booster.svg"],
        attributes: [
          { name: "Set", type: "text", value: "Evolving Skies" },
          { name: "Cards per pack", type: "number", value: "11" },
        ] as Attr[],
        stock: 48,
        lowStockThreshold: 10,
      },
      {
        slug: "elite-trainer-box",
        name: "Elite Trainer Box",
        description: "Sealed elite trainer box with 8 booster packs, sleeves and accessories.",
        price: 64.9,
        images: ["/product/sample-etb.svg"],
        attributes: [
          { name: "Color", type: "color", value: "#7c5cff" },
          { name: "Packs", type: "number", value: "8" },
        ] as Attr[],
        stock: 9,
        lowStockThreshold: 3,
      },
    ];

    for (const p of demo) {
      await db.product.create({ data: p });
    }
    console.log(`Demo products ready (${demo.length}).`);
  }

  console.log("\nSeed complete. Log in at /admin/login with your master admin account.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
