import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BrandForm } from "@/components/admin/forms/brand-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { NotFoundError } from "@/server/errors";
import { getBrand } from "@/server/services/brands";
import { updateBrandAction } from "../actions";

export const metadata: Metadata = { title: "Edit brand" };
export const instant = false;

export default async function EditBrandPage({ params }: PageProps<"/admin/brands/[id]">) {
  await requireAdmin();
  const { id } = await params;

  const brand = await getBrand(id).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });

  return (
    <>
      <PageHeader title={`Edit ${brand.name}`} back={{ href: "/admin/brands", label: "Brands" }} />
      <BrandForm
        action={updateBrandAction.bind(null, id)}
        initial={{ name: brand.name, slug: brand.slug }}
        submitLabel="Save changes"
      />
    </>
  );
}
