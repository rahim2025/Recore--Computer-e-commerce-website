"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { attempt, submit, type ActionState } from "@/lib/form-action";
import { refreshAdmin } from "@/lib/revalidate";
import { AppError } from "@/server/errors";
import { createProduct, deleteProduct, updateProduct } from "@/server/services/products";
import { uploadImages } from "@/server/storage/cloudinary";
import { MAX_PRODUCT_IMAGES, productInputSchema, type ProductInput } from "@/server/validation/product";
import { readProductForm } from "./product-form-data";

const LIST = "/admin/products";

/** Uploads any attached files and appends their URLs to the product's images. */
async function withUploadedImages(input: ProductInput, files: File[]): Promise<ProductInput> {
  const uploaded = await uploadImages(files);
  const images = [...input.images, ...uploaded];
  if (images.length > MAX_PRODUCT_IMAGES) {
    throw new AppError(`A product can have at most ${MAX_PRODUCT_IMAGES} images`);
  }
  return { ...input, images };
}

export async function createProductAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const { raw, values, files, extraFieldErrors } = readProductForm(formData);
  const result = await submit(
    productInputSchema,
    raw,
    values,
    async (input) => createProduct(await withUploadedImages(input, files)),
    extraFieldErrors,
  );
  if (!result.ok) return result;
  refreshAdmin();
  redirect(LIST);
}

export async function updateProductAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const { raw, values, files, extraFieldErrors } = readProductForm(formData);
  const result = await submit(
    productInputSchema,
    raw,
    values,
    async (input) => updateProduct(id, await withUploadedImages(input, files)),
    extraFieldErrors,
  );
  if (!result.ok) return result;
  refreshAdmin();
  redirect(LIST);
}

export async function deleteProductAction(id: string) {
  await requireAdmin();
  const error = await attempt(() => deleteProduct(id));
  refreshAdmin();
  redirect(error ? `${LIST}?error=${encodeURIComponent(error)}` : LIST);
}
