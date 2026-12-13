import { z } from "zod";
import { optionalSlug } from "./common";

export const brandInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  slug: optionalSlug,
});

export type BrandInput = z.infer<typeof brandInputSchema>;
