import { prisma } from "../db";
import { ConflictError, NotFoundError, guardWrite } from "../errors";
import { resolveSlug } from "../utils/slug";
import type { BrandInput } from "../validation/brand";

const messages = {
  conflict: "A brand with this name or slug already exists",
  notFound: "Brand not found",
};

export function listBrands() {
  return prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
}

export function listBrandOptions() {
  return prisma.brand.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export async function getBrand(id: string) {
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) throw new NotFoundError("Brand");
  return brand;
}

export function createBrand(input: BrandInput) {
  return guardWrite(
    () =>
      prisma.brand.create({
        data: { name: input.name, slug: resolveSlug(input.slug, input.name) },
      }),
    messages,
  );
}

export function updateBrand(id: string, input: BrandInput) {
  return guardWrite(
    () =>
      prisma.brand.update({
        where: { id },
        data: { name: input.name, slug: resolveSlug(input.slug, input.name) },
      }),
    messages,
  );
}

export async function deleteBrand(id: string) {
  const brand = await prisma.brand.findUnique({
    where: { id },
    select: { _count: { select: { products: true } } },
  });
  if (!brand) throw new NotFoundError("Brand");
  if (brand._count.products > 0) {
    throw new ConflictError("This brand still has products. Move or delete them first.");
  }
  await prisma.brand.delete({ where: { id } });
}
