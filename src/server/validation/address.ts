import { z } from "zod";
import { DELIVERY_AREAS, type DeliveryArea } from "../utils/shipping";
import { phoneSchema } from "./common";

export const MAX_ADDRESSES = 5;

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Give this address a name, e.g. Home").max(30),
  recipient: z.string().trim().min(2, "Enter the recipient's name").max(100),
  phone: phoneSchema,
  address: z.string().trim().min(8, "Enter the full address").max(300),
  city: z.string().trim().min(2, "Enter the city or district").max(60),
  area: z.enum(Object.keys(DELIVERY_AREAS) as [DeliveryArea, ...DeliveryArea[]], "Choose a delivery area"),
  isDefault: z.preprocess((value) => value === "on" || value === "1", z.boolean()),
});

export type AddressInput = z.infer<typeof addressSchema>;
