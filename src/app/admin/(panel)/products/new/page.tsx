import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/forms/product-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { listBrandOptions } from "@/server/services/brands";
import { listCategoryOptions } from "@/server/services/categories";
import { isImageUploadConfigured } from "@/server/storage/cloudinary";
import { createProductAction } from "../actions";

export const metadata: Metadata = { title: "New product" };
export const instant = false;

export default async function NewProductPage() {
  await requireAdmin();
  const [categories, brands] = await Promise.all([listCategoryOptions(), listBrandOptions()]);

  return (
    <>
      <PageHeader
        title="Add product"
        description="Fill in the details, add images, then save."
        back={{ href: "/admin/products", label: "Products" }}
      />
      <ProductForm
        action={createProductAction}
        categories={categories}
        brands={brands}
        uploadEnabled={isImageUploadConfigured()}
        submitLabel="Create product"
      />
    </>
  );
}
