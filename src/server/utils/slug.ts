import { AppError } from "../errors";

/** Lowercase ASCII slug: "ASUS ROG Strix G16!" -> "asus-rog-strix-g16". */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/** Uses the explicit slug when given, otherwise derives one from `fallbackText`. */
export function resolveSlug(explicit: string | undefined, fallbackText: string): string {
  const slug = explicit ?? slugify(fallbackText);
  if (!slug) throw new AppError("Could not generate a slug from the name; please enter one.");
  return slug;
}
