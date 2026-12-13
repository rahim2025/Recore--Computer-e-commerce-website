import type { ProductFormValues } from "@/components/admin/forms/product-form";
import { textFields } from "@/lib/form-action";
import { coerceSpecs, formatSpecs, parseSpecs } from "@/server/utils/specs";

/** Splits the "one URL per line" textarea. */
function parseImageLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Turns the product form's FormData into the raw object for productInputSchema. */
export function readProductForm(formData: FormData) {
  const fields = textFields(formData);
  const { specs, invalidLines } = parseSpecs(fields.specs ?? "");

  const files = formData
    .getAll("imageFiles")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  const extraFieldErrors: Record<string, string[]> = invalidLines.length
    ? { specs: [`Use “name: value” on each line. Check: ${invalidLines.join("; ")}`] }
    : {};

  return {
    raw: {
      ...fields,
      isActive: fields.isActive === "on",
      images: parseImageLines(fields.images ?? ""),
      specs,
    },
    // Echoed back into the form after an error.
    values: fields,
    files,
    extraFieldErrors,
  };
}

/** Maps a stored product to the form's initial values. */
export function toProductFormValues(product: {
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  categoryId: string;
  brandId: string;
  isActive: boolean;
  images: string[];
  specs: unknown;
}): ProductFormValues {
  return {
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    description: product.description ?? "",
    price: String(product.price),
    salePrice: product.salePrice === null ? "" : String(product.salePrice),
    stock: String(product.stock),
    categoryId: product.categoryId,
    brandId: product.brandId,
    isActive: product.isActive,
    images: product.images.join("\n"),
    specs: formatSpecs(coerceSpecs(product.specs)),
  };
}
