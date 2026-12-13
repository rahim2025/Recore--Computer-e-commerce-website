import { prisma } from "../db";
import { effectivePrice } from "../utils/money";
import type { CartItemInput } from "../validation/order";

export type CartLine = {
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  /** Price per unit the customer would pay right now. */
  unitPrice: number;
  /** Regular price, for showing a strike-through when on sale. */
  listPrice: number;
  stock: number;
};

/**
 * Looks up the current state of the products in a cart. Products that were deleted,
 * hidden or are out of stock are left out of `lines` and reported in `unavailable`.
 */
export async function resolveCart(items: CartItemInput[]) {
  const ids = [...new Set(items.map((item) => item.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    select: { id: true, name: true, slug: true, images: true, price: true, salePrice: true, stock: true },
  });
  const byId = new Map(products.map((product) => [product.id, product]));

  const lines: CartLine[] = [];
  const unavailable: string[] = [];
  for (const id of ids) {
    const product = byId.get(id);
    if (!product || product.stock === 0) {
      unavailable.push(id);
      continue;
    }
    lines.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] ?? null,
      unitPrice: effectivePrice(product),
      listPrice: product.price,
      stock: product.stock,
    });
  }
  return { lines, unavailable };
}
