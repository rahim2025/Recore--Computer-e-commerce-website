"use server";

import { resolveCart } from "@/server/services/cart";
import { cartItemsSchema } from "@/server/validation/order";

/** Current price and stock for the products in the browser's cart. */
export async function resolveCartAction(items: unknown) {
  const parsed = cartItemsSchema.safeParse(items);
  if (!parsed.success) return { lines: [], unavailable: [] };
  return resolveCart(parsed.data);
}
