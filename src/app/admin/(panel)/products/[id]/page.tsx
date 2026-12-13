import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/forms/product-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { NotFoundError } from "@/server/errors";
import { listBrandOptions } from "@/server/services/brands";
import { listCategoryOptions } from "@/server/services/categories";
import { getProduct } from "@/server/services/products";
import { isImageUploadConfigured } from "@/server/storage/cloudinary";
import { updateProductAction } from "../actions";
import { toProductFormValues } from "../product-form-data";

export const metadata: Metadata = { title: "Edit product" };
export const instant = false;

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;

  const [product, categories, brands] = await Promise.all([
    getProduct(id).catch((error) => {
      if (error instanceof NotFoundError) notFound();
      throw error;
    }),
    listCategoryOptions(),
    listBrandOptions(),
  ]);

  return (
    <>
      <PageHeader
        title="Edit product"
        description={product.name}
        back={{ href: "/admin/products", label: "Products" }}
      />
      <ProductForm
        key={product.updatedAt.getTime()}
        action={updateProductAction.bind(null, id)}
        categories={categories}
        brands={brands}
        uploadEnabled={isImageUploadConfigured()}
        initial={toProductFormValues(product)}
        submitLabel="Save changes"
      />
    </>
  );
}
