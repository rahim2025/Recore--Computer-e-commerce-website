"use server";

import { getCurrentUser } from "@/lib/auth";
import { submit, textFields, type ActionState } from "@/lib/form-action";
import { placeOrder } from "@/server/services/orders";
import { placeOrderSchema } from "@/server/validation/order";

export type PlaceOrderState = ActionState & { orderId?: string };

function parseItems(value: string | undefined): unknown {
  try {
    return JSON.parse(value ?? "[]");
  } catch {
    return [];
  }
}

export async function placeOrderAction(_prev: PlaceOrderState, formData: FormData): Promise<PlaceOrderState> {
  const fields = textFields(formData);
  const { items, ...values } = fields;

  const user = await getCurrentUser();
  let orderId: string | undefined;
  const result = await submit(placeOrderSchema, { ...values, items: parseItems(items) }, values, async (input) => {
    orderId = (await placeOrder(input, user?.id)).id;
  });

  // The cart is cleared by the browser once it sees the order id.
  if (result.ok && orderId) return { ok: true, orderId };
  return result.fieldErrors?.items ? { ...result, message: result.fieldErrors.items[0] } : result;
}
