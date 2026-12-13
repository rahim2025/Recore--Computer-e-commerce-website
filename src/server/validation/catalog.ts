import { z } from "zod";

export const SORT_OPTIONS = {
  newest: "Newest first",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name: A to Z",
} as const;

export type SortKey = keyof typeof SORT_OPTIONS;

export const STORE_PAGE_SIZE = 12;

const toList = (value: unknown) => (value === undefined ? [] : Array.isArray(value) ? value : [value]);

const priceBound = z.coerce.number().int().min(0).max(100_000_000).optional().catch(undefined);

/**
 * Query-string filters for public product listings. Every field falls back to a safe
 * default, so a hand-edited URL never errors.
 */
export const storeListQuerySchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  brand: z.preprocess(toList, z.array(z.string().max(120)).max(20)).catch([]),
  minPrice: priceBound,
  maxPrice: priceBound,
  inStock: z.preprocess((value) => value === "1", z.boolean()).catch(false),
  sort: z.enum(Object.keys(SORT_OPTIONS) as [SortKey, ...SortKey[]]).catch("newest"),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});

export type StoreListQuery = z.infer<typeof storeListQuerySchema>;
