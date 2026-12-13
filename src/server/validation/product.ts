import { z } from "zod";
import { optionalInt, optionalSlug, optionalText, requiredId } from "./common";
import { MAX_PRODUCT_IMAGES } from "./image-rules";

export { MAX_PRODUCT_IMAGES };

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(200),
    slug: optionalSlug,
    sku: z.string().trim().min(2, "SKU is required").max(60),
    description: optionalText(5000),
    price: z.coerce.number("Enter a price").int("Whole taka only").min(0).max(100_000_000),
    salePrice: optionalInt(0),
    stock: z.coerce.number("Enter the stock").int("Whole numbers only").min(0).max(1_000_000),
    categoryId: requiredId("category"),
    brandId: requiredId("brand"),
    isActive: z.boolean(),
    images: z.array(z.url("Each image must be a valid URL")).max(MAX_PRODUCT_IMAGES),
    specs: z.record(z.string(), z.string()),
  })
  .refine((p) => p.salePrice === undefined || p.salePrice < p.price, {
    path: ["salePrice"],
    message: "Sale price must be lower than the regular price",
  });

export type ProductInput = z.infer<typeof productInputSchema>;

export const productListQuerySchema = z.object({
  q: optionalText(100),
  categoryId: z.preprocess((v) => (v === "" ? undefined : v), z.string().optional()),
  brandId: z.preprocess((v) => (v === "" ? undefined : v), z.string().optional()),
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z.coerce.number().int().min(1).max(100).catch(20),
});

export type ProductListQuery = z.infer<typeof productListQuerySchema>;
