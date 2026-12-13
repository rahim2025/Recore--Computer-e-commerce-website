"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { attempt, submit, textFields, type ActionState } from "@/lib/form-action";
import { refreshAdmin } from "@/lib/revalidate";
import { createCategory, deleteCategory, updateCategory } from "@/server/services/categories";
import { categoryInputSchema } from "@/server/validation/category";

const LIST = "/admin/categories";

export async function createCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const fields = textFields(formData);
  const result = await submit(categoryInputSchema, fields, fields, createCategory);
  if (!result.ok) return result;
  refreshAdmin();
  redirect(LIST);
}

export async function updateCategoryAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const fields = textFields(formData);
  const result = await submit(categoryInputSchema, fields, fields, (input) => updateCategory(id, input));
  if (!result.ok) return result;
  refreshAdmin();
  redirect(LIST);
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();
  const error = await attempt(() => deleteCategory(id));
  refreshAdmin();
  redirect(error ? `${LIST}?error=${encodeURIComponent(error)}` : LIST);
}
