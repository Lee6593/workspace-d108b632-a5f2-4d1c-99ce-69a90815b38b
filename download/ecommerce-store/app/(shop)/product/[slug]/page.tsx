// Product detail page: gallery on the left, name / price / attributes /
// add-to-cart on the right. Select-type attributes become dropdowns,
// all other types are shown as info chips.

import { notFound } from "next/navigation";
import { db, readAttributes, readImages } from "@/lib/db";
import { formatPrice } from "@/lib/config";
import AddToCart from "@/components/AddToCart";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await db.product.findUnique({ where: { slug: params.slug } });
  if (!product || !product.active) notFound();

  const images = readImages(product.images);
  const attributes = readAttributes(product.attributes);
  const infoChips = attributes.filter((a) => a.type !== "select" || (a.options?.length ?? 0) <= 1);
  const mainImage = images[0] || "/product/placeholder.svg";

  return (
    <div className="container">
      <div className="product-page">
        <div className="product-gallery">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="main-img" src={mainImage} alt={product.name} />
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={`${product.name} ${i + 1}`} className={i === 0 ? "active" : ""} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 style={{ fontSize: "1.6rem" }}>{product.name}</h1>
          <p className="price mt-1" style={{ fontSize: "1.5rem" }}>
            {formatPrice(product.price)}
          </p>
          <p className="muted mt-1">
            {product.stock > 0 ? `In stock: ${product.stock}` : "Currently sold out"}
          </p>

          <AddToCart
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              stock: product.stock,
              attributes,
            }}
            image={mainImage}
          />

          {infoChips.length > 0 && (
            <div className="chip-row mt-3">
              {infoChips.map((a) => (
                <span className="chip" key={a.name}>
                  {a.type === "color" && a.value ? (
                    <>
                      <span className="dot" style={{ background: a.value }} />
                      {a.name}: {a.value}
                    </>
                  ) : (
                    <>
                      {a.name}: {a.value ?? ""}
                    </>
                  )}
                </span>
              ))}
            </div>
          )}

          {product.description && (
            <>
              <h2 className="section-title mt-3">Description</h2>
              <p className="muted" style={{ whiteSpace: "pre-line" }}>
                {product.description}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
