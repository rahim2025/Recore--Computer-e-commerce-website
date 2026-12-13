import type { Metadata } from "next";
import { BrandForm } from "@/components/admin/forms/brand-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { createBrandAction } from "../actions";

export const metadata: Metadata = { title: "New brand" };
export const instant = false;

export default async function NewBrandPage() {
  await requireAdmin();

  return (
    <>
      <PageHeader title="New brand" back={{ href: "/admin/brands", label: "Brands" }} />
      <BrandForm action={createBrandAction} submitLabel="Create brand" />
    </>
  );
}
