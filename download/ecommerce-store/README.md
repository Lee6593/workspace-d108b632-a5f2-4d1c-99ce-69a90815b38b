# MonoStore — Open-Source E-Commerce Platform

A complete online store you host yourself on **GitHub** (code) and **Vercel** (deployment), with three clearly separated components:

| # | Component | Where it lives |
|---|-----------|----------------|
| 1 | **Storefront** (what customers see) | `app/(shop)/`, `components/` |
| 2 | **Admin site** (written in code) | `app/admin/`, `components/admin/` |
| 3 | **Database code** (open-source data layer that reads & writes the DB) | `prisma/`, `lib/` |

Built with **Next.js 14 (App Router) + TypeScript + Prisma + PostgreSQL** — all open source (MIT licence, see `LICENSE`).

---

## What the store can do

**Storefront**

- Black or white background — chosen in the admin panel, applied site-wide instantly
- Banners in several places (home top / middle / bottom, checkout) — the admin picks each banner's placement and its contents (title, subtitle, picture, button)
- Product grid with **2 or 4 products per row** — chosen in the admin panel
- Product pages with picture galleries and flexible **attributes** (select dropdowns for choices like size/grade, text/number/color info chips)
- Convenient **Add to Cart** buttons on cards and product pages + **Buy Now**
- Cart and checkout always show items the same way: **picture on the left, ×qty on the right**
- **Customer accounts** (register / login / order history) — can be turned on or off by the master admin
- Checkout creates the order, checks stock and prices server-side, and decreases stock

**Admin site** — you are the **master admin** and see everything. You create user ids and passwords for sub-admins, each restricted to their own job:

| Role | What they can see & do |
|------|------------------------|
| Design Admin | background colour (black/white), product rows (2/4), banners |
| Product Control | create/edit products, pictures, attributes, prices |
| Inventory Admin | stock levels, low-stock thresholds |
| Restock Control | low-stock alerts, restocking, restock history |
| Delivery Control | orders, delivery statuses, customer addresses |
| **Master Admin (you)** | everything + sub-admin accounts + store settings |

**Database** (PostgreSQL via Prisma, fully open-source code)

- Customers and products (with their attributes) are stored in **two separate, clearly named tables**: `Customer` and `Product`
- **Flexible attributes**: each product stores its attributes as a JSON list, so you can give any product any attributes without ever changing the database schema. Types: `text`, `number`, `select` (with options), `color`.
- **Security & encryption**: passwords are bcrypt-hashed; customer phone/address and delivery addresses are **AES-256-GCM encrypted at rest**; sessions are signed JWTs in httpOnly cookies; the API re-checks every price and stock level on the server.
- **Backups against data loss**: a daily automatic JSON backup (Vercel Cron → `/api/cron/backup`) and a weekly full SQL dump (GitHub Actions).

**Payments**: not connected yet by design. Checkout uses the "manual" provider (pay on delivery / arrange transfer). When you are ready for Stripe/PayPal, add one file in `lib/payments/` and pick it in Admin → Store Settings — no other changes needed (see *Adding a payment provider* below).

---

## Project structure (matches a standard Next.js GitHub repo)

```
ecommerce-store/
├── app/
│   ├── layout.tsx                # theme (black/white) applied site-wide
│   ├── globals.css               # all styling + both themes
│   ├── (shop)/                   # 1. THE STOREFRONT
│   │   ├── page.tsx              #    home: banners + product grid
│   │   ├── product/[slug]/       #    product page (gallery, attributes, add to cart)
│   │   ├── cart/                  #    cart (picture left, ×qty right)
│   │   ├── checkout/             #    checkout (address + order summary)
│   │   ├── order/[id]/           #    order confirmation / status
│   │   ├── account/              #    customer order history
│   │   ├── login/  register/     #    customer accounts
│   ├── admin/                    # 2. THE ADMIN SITE
│   │   ├── login/                #    admin login (master + sub-admins)
│   │   └── (dashboard)/          #    role-guarded pages:
│   │       ├── page.tsx          #      dashboard
│   │       ├── design/           #      theme + grid + banners
│   │       ├── products/         #      products list + new/edit
│   │       ├── inventory/        #      stock levels
│   │       ├── restock/          #      low stock + history
│   │       ├── delivery/         #      orders + status
│   │       ├── customers/        #      customer list
│   │       ├── admins/           #      create sub-admins (master only)
│   │       └── settings/         #      store settings (master only)
│   └── api/                      # REST API (auth, orders, admin, backups)
├── components/                   # UI building blocks (storefront + admin)
├── lib/                          # 3. DATABASE CODE / shared logic
│   ├── db.ts                     #    Prisma client + shared types
│   ├── auth.ts                   #    JWT sessions, login guards
│   ├── crypto.ts                 #    AES-256-GCM encryption
│   ├── roles.ts                  #    who may see what
│   ├── config.ts                 #    price formatting, slugs
│   └── payments/                 #    payment providers (manual for now)
├── prisma/
│   ├── schema.prisma             #    database tables (customers | products)
│   └── seed.ts                   #    creates master admin + demo data
├── public/product/               # product pictures (upload via GitHub)
├── .github/workflows/backup.yml  # weekly database backup
├── .env.example                  # environment variables template
├── vercel.json                   # Vercel cron (daily backup)
├── package.json  tsconfig.json  next.config.mjs
└── README.md  LICENSE
```

---

## Setup guide — from zero to live store

### 1. Put the code on GitHub

1. Create a new **empty** repository on GitHub (e.g. `monostore`). Do **not** add a README there.
2. Download / copy these files to a folder on your computer, open a terminal in it, then:

```bash
git init
git add .
git commit -m "MonoStore: storefront + admin + database"
git branch -M main
git remote add origin https://github.com/<your-username>/monostore.git
git push -u origin main
```

### 2. Create the database (free)

Pick one — both have free tiers:

- **Vercel Postgres**: on Vercel → your project → *Storage* → *Create Database* → *Postgres*.
- **Neon** (neon.tech): create a project, copy the **pooled** connection string.
- **Supabase**: create a project → *Database* → *Connection string* → URI.

You now have a `DATABASE_URL` like:
`postgresql://user:password@host/dbname?sslmode=require`

### 3. Run it locally (first time)

```bash
cp .env.example .env          # then edit .env (see the table below)
npm install
npx prisma db push            # creates all tables in your database
npm run seed                  # creates YOUR master admin + demo data
npm run dev                   # open http://localhost:3000
```

Log into the admin at `http://localhost:3000/admin/login` with the username/password you set in `.env` (`MASTER_ADMIN_USERNAME` / `MASTER_ADMIN_PASSWORD`).

### 4. Deploy to Vercel

1. On [vercel.com](https://vercel.com) → *Add New* → *Project* → import your GitHub repo.
2. Vercel reads the settings automatically. Before you click **Deploy**, add the **Environment Variables** (Project → Settings → Environment Variables):

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | your Postgres connection string |
| `JWT_SECRET` | any long random string (keep secret) |
| `ENCRYPTION_KEY` | 64 hex characters — generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CRON_SECRET` | any long random string (used by the daily backup) |

3. Click **Deploy**. Your store is live at `https://your-project.vercel.app`.
4. Run the seed once against the production database (if you didn't use the DB earlier):

```bash
# on your computer, with the production DATABASE_URL in .env
npx prisma db push
npm run seed
```

5. **Keep your secrets safe**: `ENCRYPTION_KEY` and `JWT_SECRET` must never change after you have real data — losing `ENCRYPTION_KEY` means encrypted addresses can't be read. Save them in a password manager.

### 5. Upload product pictures

Upload images to the `public/product/` folder of your GitHub repo (GitHub web: *Add file* → *Upload files*), then in Admin → Products use `/product/filename.jpg` as the picture. Commit → Vercel redeploys automatically → the pictures appear. You can also use any external image URL.

### 6. Turn on weekly backups

GitHub repo → *Settings* → *Secrets and variables* → *Actions* → *New repository secret*: name `DATABASE_URL`, value = your connection string. The weekly SQL-dump workflow in `.github/workflows/backup.yml` activates automatically. The daily JSON backup via Vercel Cron is already active once `CRON_SECRET` is set.

---

## Day-to-day use

- **Change background to black/white or rows 2/4**: Admin → Design & Banners
- **Add/change a banner**: Admin → Design & Banners → choose the placement and its contents
- **Add a product** (with pictures & attributes): Admin → Products → New product
- **See new products in the store**: just reload the storefront — every page is live
- **Create sub-admins**: Admin → Sub-Admins → user id + password + role
- **Turn customer login on/off**: Admin → Store Settings

## Adding a payment provider later (Stripe example)

1. `npm install stripe` and put your secret key in Vercel env vars.
2. Create `lib/payments/stripe.ts`:

```ts
import Stripe from "stripe";
import type { PaymentIntentInput, PaymentResult, PaymentProvider } from "./index";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const stripeProvider: PaymentProvider = {
  key: "stripe",
  label: "Stripe (card payments)",
  async createPayment(intent: PaymentIntentInput): Promise<PaymentResult> {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price_data: { currency: "usd", unit_amount: Math.round(intent.total * 100), product_data: { name: `Order #${intent.orderId}` } }, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/order/${intent.orderId}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout`,
    });
    return { ok: true, paymentStatus: "PENDING", redirectUrl: session.url ?? undefined };
  },
};
```

3. Register it in `lib/payments/index.ts` (`stripe: stripeProvider`).
4. Admin → Store Settings → select *Stripe*.

## Tech stack & licences

- [Next.js](https://nextjs.org) (MIT) · [Prisma](https://prisma.io) (Apache-2.0) · [jose](https://github.com/panva/jose) (MIT) · [bcryptjs](https://github.com/dcodeIO/bcrypt.js) (BSD-3)
- This project itself: MIT (see `LICENSE`)
