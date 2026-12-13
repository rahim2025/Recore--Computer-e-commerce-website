import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryForm } from "@/components/admin/forms/category-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { NotFoundError } from "@/server/errors";
import { getCategory, listCategoryOptions } from "@/server/services/categories";
import { updateCategoryAction } from "../actions";

export const metadata: Metadata = { title: "Edit category" };
export const instant = false;

export default async function EditCategoryPage({ params }: PageProps<"/admin/categories/[id]">) {
  await requireAdmin();
  const { id } = await params;

  const category = await getCategory(id).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });
  const options = await listCategoryOptions();

  return (
    <>
      <PageHeader title={`Edit ${category.name}`} back={{ href: "/admin/categories", label: "Categories" }} />
      <CategoryForm
        action={updateCategoryAction.bind(null, id)}
        parentOptions={options.filter((option) => option.id !== id)}
        initial={{ name: category.name, slug: category.slug, parentId: category.parentId }}
        submitLabel="Save changes"
      />
    </>
  );
}
