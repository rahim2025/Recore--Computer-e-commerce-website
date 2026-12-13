import type { Metadata } from "next";
import { CategoryForm } from "@/components/admin/forms/category-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { listCategoryOptions } from "@/server/services/categories";
import { createCategoryAction } from "../actions";

export const metadata: Metadata = { title: "New category" };
export const instant = false;

export default async function NewCategoryPage() {
  await requireAdmin();
  const parentOptions = await listCategoryOptions();

  return (
    <>
      <PageHeader title="New category" back={{ href: "/admin/categories", label: "Categories" }} />
      <CategoryForm action={createCategoryAction} parentOptions={parentOptions} submitLabel="Create category" />
    </>
  );
}
