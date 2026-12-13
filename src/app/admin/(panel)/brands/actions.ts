"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { attempt, submit, textFields, type ActionState } from "@/lib/form-action";
import { refreshAdmin } from "@/lib/revalidate";
import { createBrand, deleteBrand, updateBrand } from "@/server/services/brands";
import { brandInputSchema } from "@/server/validation/brand";

const LIST = "/admin/brands";

export async function createBrandAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const fields = textFields(formData);
  const result = await submit(brandInputSchema, fields, fields, createBrand);
  if (!result.ok) return result;
  refreshAdmin();
  redirect(LIST);
}

export async function updateBrandAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const fields = textFields(formData);
  const result = await submit(brandInputSchema, fields, fields, (input) => updateBrand(id, input));
  if (!result.ok) return result;
  refreshAdmin();
  redirect(LIST);
}

export async function deleteBrandAction(id: string) {
  await requireAdmin();
  const error = await attempt(() => deleteBrand(id));
  refreshAdmin();
  redirect(error ? `${LIST}?error=${encodeURIComponent(error)}` : LIST);
}
