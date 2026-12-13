import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "../db";
import { NotFoundError } from "../errors";
import {
  type CategoryNode,
  buildCategoryTree,
  collectCategoryIds,
  findCategoryPath,
} from "../utils/category-tree";
import { coerceSpecs } from "../utils/specs";
import { STORE_PAGE_SIZE, type SortKey, type StoreListQuery } from "../validation/catalog";

/** Public storefront reads. Everything here only ever returns active products. */

const cardSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  salePrice: true,
  stock: true,
  images: true,
  brand: { select: { name: true } },
} satisfies Prisma.ProductSelect;

export type StoreProductCard = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

export async function listStoreCategories(): Promise<CategoryNode[]> {
  const [rows, grouped] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, parentId: true },
    }),
    prisma.product.groupBy({ by: ["categoryId"], where: { isActive: true }, _count: { _all: true } }),
  ]);
  const counts = new Map(grouped.map((group) => [group.categoryId, group._count._all]));
  return buildCategoryTree(rows, counts);
}

/** The category (by slug) with its breadcrumb path and every id a listing should include. */
export async function getStoreCategory(slug: string) {
  const path = findCategoryPath(await listStoreCategories(), slug);
  if (!path) throw new NotFoundError("Category");
  const category = path[path.length - 1];
  return { category, path, categoryIds: collectCategoryIds(category) };
}

// Price sorting uses the regular price; sale prices are not factored into the order.
const orderings: Record<SortKey, Prisma.ProductOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }],
  "price-asc": [{ price: "asc" }, { createdAt: "desc" }],
  "price-desc": [{ price: "desc" }, { createdAt: "desc" }],
  name: [{ name: "asc" }],
};

function buildWhere(query: StoreListQuery, categoryIds?: string[]): Prisma.ProductWhereInput {
  const priceRange = {
    ...(query.minPrice !== undefined && { gte: query.minPrice }),
    ...(query.maxPrice !== undefined && { lte: query.maxPrice }),
  };
  const hasPriceRange = query.minPrice !== undefined || query.maxPrice !== undefined;

  return {
    isActive: true,
    ...(categoryIds && { categoryId: { in: categoryIds } }),
    ...(query.brand.length > 0 && { brand: { slug: { in: query.brand } } }),
    ...(query.inStock && { stock: { gt: 0 } }),
    ...(query.q && {
      OR: [
        { name: { contains: query.q, mode: "insensitive" } },
        { sku: { contains: query.q, mode: "insensitive" } },
        { brand: { name: { contains: query.q, mode: "insensitive" } } },
      ],
    }),
    // Filter on what the customer actually pays: the sale price if there is one.
    ...(hasPriceRange && {
      AND: [
        {
          OR: [
            { salePrice: priceRange },
            { salePrice: null, price: priceRange },
          ],
        },
      ],
    }),
  };
}

export async function listStoreProducts(query: StoreListQuery, categoryIds?: string[]) {
  const where = buildWhere(query, categoryIds);

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      select: cardSelect,
      orderBy: orderings[query.sort],
      skip: (query.page - 1) * STORE_PAGE_SIZE,
      take: STORE_PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  return { items, total, page: query.page, pages: Math.max(1, Math.ceil(total / STORE_PAGE_SIZE)) };
}

/** Brands that have at least one active product in the given categories (or anywhere). */
export function listBrandFacets(categoryIds?: string[]) {
  return prisma.brand.findMany({
    where: { products: { some: { isActive: true, ...(categoryIds && { categoryId: { in: categoryIds } }) } } },
    orderBy: { name: "asc" },
    select: { name: true, slug: true },
  });
}

export async function getStoreProduct(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: { category: { select: { name: true, slug: true } }, brand: { select: { name: true, slug: true } } },
  });
  if (!product) throw new NotFoundError("Product");
  return { ...product, specs: coerceSpecs(product.specs) };
}

export function listRelatedProducts(productId: string, categoryId: string, take = 4) {
  return prisma.product.findMany({
    where: { isActive: true, categoryId, id: { not: productId } },
    select: cardSelect,
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function getHomeProducts() {
  const [newArrivals, deals] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      select: cardSelect,
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.product.findMany({
      where: { isActive: true, salePrice: { not: null } },
      select: cardSelect,
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);
  return { newArrivals, deals };
}
