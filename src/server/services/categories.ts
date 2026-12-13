import { prisma } from "../db";
import { AppError, ConflictError, NotFoundError, guardWrite } from "../errors";
import { resolveSlug } from "../utils/slug";
import type { CategoryInput } from "../validation/category";

const messages = {
  conflict: "A category with this slug already exists",
  notFound: "Category not found",
};

export function listCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      parent: { select: { name: true } },
      _count: { select: { products: true, children: true } },
    },
  });
}

/** Flat list for <select>s, labelled "Parent › Child". */
export async function listCategoryOptions() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, parent: { select: { name: true } } },
  });
  return categories
    .map((c) => ({ id: c.id, label: c.parent ? `${c.parent.name} › ${c.name}` : c.name }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export async function getCategory(id: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new NotFoundError("Category");
  return category;
}

export async function createCategory(input: CategoryInput) {
  return guardWrite(
    () =>
      prisma.category.create({
        data: {
          name: input.name,
          slug: resolveSlug(input.slug, input.name),
          parentId: input.parentId ?? null,
        },
      }),
    messages,
  );
}

export async function updateCategory(id: string, input: CategoryInput) {
  if (input.parentId) await assertNoCycle(id, input.parentId);
  return guardWrite(
    () =>
      prisma.category.update({
        where: { id },
        data: {
          name: input.name,
          slug: resolveSlug(input.slug, input.name),
          parentId: input.parentId ?? null,
        },
      }),
    messages,
  );
}

export async function deleteCategory(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    select: { _count: { select: { products: true, children: true } } },
  });
  if (!category) throw new NotFoundError("Category");
  if (category._count.products > 0) {
    throw new ConflictError("This category still has products. Move or delete them first.");
  }
  if (category._count.children > 0) {
    throw new ConflictError("This category has sub-categories. Delete or move them first.");
  }
  await prisma.category.delete({ where: { id } });
}

/** A category cannot be its own ancestor. Walks up from the proposed parent. */
async function assertNoCycle(id: string, parentId: string) {
  let currentId: string | null = parentId;
  const seen = new Set<string>();
  while (currentId) {
    if (currentId === id) throw new AppError("A category cannot be moved under itself");
    if (seen.has(currentId)) break;
    seen.add(currentId);
    const row: { parentId: string | null } | null = await prisma.category.findUnique({
      where: { id: currentId },
      select: { parentId: true },
    });
    currentId = row?.parentId ?? null;
  }
}
