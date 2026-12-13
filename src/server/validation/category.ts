import { z } from "zod";
import { optionalId, optionalSlug } from "./common";

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  slug: optionalSlug,
  parentId: optionalId,
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
