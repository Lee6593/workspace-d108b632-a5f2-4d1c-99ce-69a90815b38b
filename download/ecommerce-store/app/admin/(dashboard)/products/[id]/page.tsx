// New / edit product page ("new" or a numeric id).
// The form handles: pictures, price, description, stock, and a
// flexible attribute editor (text / number / select / color).

import { notFound } from "next/navigation";
import { db, readAttributes, readImages } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function AdminProductEditPage({ params }: { params: { id: string } }) {
  await requireAdminPage("products");

  if (params.id === "new") {
    return (
      <div>
        <h1>New product</h1>
        <p className="page-sub">Fill in the details - it goes live on the storefront immediately.</p>
        <ProductForm />
      </div>
    );
  }

  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const product = await db.product.findUnique({ where: { id } });
  if (!product) notFound();

  return (
    <div>
      <h1>Edit product</h1>
      <p className="page-sub">Changes appear on the storefront after the next reload.</p>
      <ProductForm
        productId={product.id}
        initial={{
          name: product.name,
          slug: product.slug,
          price: product.price,
          description: product.description,
          images: readImages(product.images).join("\n"),
          attributes: readAttributes(product.attributes),
          stock: product.stock,
          lowStockThreshold: product.lowStockThreshold,
          active: product.active,
        }}
      />
    </div>
  );
}
