import { z } from "zod";
import { DELIVERY_AREAS, type DeliveryArea } from "../utils/shipping";
import { phoneSchema } from "./common";
import { MAX_CART_LINES, MAX_LINE_QUANTITY } from "./order-rules";

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const cartItemSchema = z.object({
  productId: z.string().min(1).max(60),
  quantity: z.coerce.number().int().min(1).max(MAX_LINE_QUANTITY),
});

export const cartItemsSchema = z
  .array(cartItemSchema)
  .min(1, "Your cart is empty")
  .max(MAX_CART_LINES, `You can order at most ${MAX_CART_LINES} different products at once`);

export type CartItemInput = z.infer<typeof cartItemSchema>;

export const placeOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name").max(100),
  phone: phoneSchema,
  email: z.preprocess(blankToUndefined, z.email("Enter a valid email").max(120).optional()),
  address: z.string().trim().min(8, "Enter your full delivery address").max(300),
  city: z.string().trim().min(2, "Enter your city or district").max(60),
  area: z.enum(Object.keys(DELIVERY_AREAS) as [DeliveryArea, ...DeliveryArea[]], "Choose a delivery area"),
  items: cartItemsSchema,
});

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export const orderListQuerySchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]).optional().catch(undefined),
  q: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10000).catch(1),
});

export type OrderListQuery = z.infer<typeof orderListQuerySchema>;
