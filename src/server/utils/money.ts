const formatter = new Intl.NumberFormat("en-IN");

/** Prices are whole BDT; en-IN grouping gives the familiar 1,25,000 style. */
export function formatPrice(amount: number): string {
  return `৳${formatter.format(amount)}`;
}

type Priced = { price: number; salePrice: number | null };

export function effectivePrice(product: Priced): number {
  return product.salePrice !== null && product.salePrice < product.price ? product.salePrice : product.price;
}

/** Whole-number discount percentage, or 0 when the product is not on sale. */
export function discountPercent(product: Priced): number {
  const current = effectivePrice(product);
  return current < product.price ? Math.round((1 - current / product.price) * 100) : 0;
}
