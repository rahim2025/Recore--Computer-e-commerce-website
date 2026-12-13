import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "../db";
import { ConflictError, NotFoundError, guardWrite } from "../errors";
import { deleteUploadedImages } from "../storage/cloudinary";
import { resolveSlug } from "../utils/slug";
import type { ProductInput, ProductListQuery } from "../validation/product";

const messages = {
  conflict: "A product with this slug or SKU already exists",
  notFound: "Product not found",
};

export async function listProducts(query: ProductListQuery) {
  const where: Prisma.ProductWhereInput = {
    ...(query.categoryId && { categoryId: query.categoryId }),
    ...(query.brandId && { brandId: query.brandId }),
    ...(query.q && {
      OR: [
        { name: { contains: query.q, mode: "insensitive" } },
        { sku: { contains: query.q, mode: "insensitive" } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { category: { select: { name: true } }, brand: { select: { name: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    pages: Math.max(1, Math.ceil(total / query.pageSize)),
  };
}

export async function getProduct(id: string) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new NotFoundError("Product");
  return product;
}

function toData(input: ProductInput) {
  return {
    name: input.name,
    slug: resolveSlug(input.slug, input.name),
    sku: input.sku,
    description: input.description ?? null,
    price: input.price,
    salePrice: input.salePrice ?? null,
    stock: input.stock,
    isActive: input.isActive,
    images: input.images,
    specs: input.specs,
    categoryId: input.categoryId,
    brandId: input.brandId,
  };
}

export function createProduct(input: ProductInput) {
  return guardWrite(() => prisma.product.create({ data: toData(input) }), messages);
}

export async function updateProduct(id: string, input: ProductInput) {
  const before = await prisma.product.findUnique({ where: { id }, select: { images: true } });
  const product = await guardWrite(() => prisma.product.update({ where: { id }, data: toData(input) }), messages);
  await releaseImages((before?.images ?? []).filter((url) => !input.images.includes(url)));
  return product;
}

export async function deleteProduct(id: string) {
  const orderCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderCount > 0) {
    throw new ConflictError("This product appears in orders. Deactivate it instead of deleting.");
  }
  const deleted = await guardWrite(() => prisma.product.delete({ where: { id } }), messages);
  await releaseImages(deleted.images);
}

/** Deletes images from storage unless another product still uses them. Best-effort. */
async function releaseImages(urls: string[]) {
  if (urls.length === 0) return;
  const stillUsed = await prisma.product.findMany({
    where: { images: { hasSome: urls } },
    select: { images: true },
  });
  const inUse = new Set(stillUsed.flatMap((product) => product.images));
  await deleteUploadedImages(urls.filter((url) => !inUse.has(url)));
}
