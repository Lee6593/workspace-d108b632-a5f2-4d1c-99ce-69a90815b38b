// The product grid. The admin chooses 2 or 4 products per row
// (Admin -> Design); this component applies that setting.
import ProductCard, { type CardProduct } from "./ProductCard";

export default function ProductGrid({
  products,
  columns,
}: {
  products: CardProduct[];
  columns: number;
}) {
  const colClass = columns === 2 ? "cols-2" : "cols-4";
  if (products.length === 0) {
    return (
      <div className="empty">
        <div className="big">📦</div>
        <p>No products yet. They will appear here as soon as the product team adds them.</p>
      </div>
    );
  }
  return (
    <div className={`product-grid ${colClass}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
