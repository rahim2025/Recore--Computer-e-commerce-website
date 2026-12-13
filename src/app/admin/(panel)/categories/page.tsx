import { Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/form";
import { EmptyRow, Table, TableCard, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { listCategories } from "@/server/services/categories";
import { deleteCategoryAction } from "./actions";

export const metadata: Metadata = { title: "Categories" };
export const instant = false;

export default async function CategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  await requireAdmin();
  const { error } = await searchParams;
  const categories = await listCategories();

  return (
    <>
      <PageHeader
        title="Categories"
        description="Group products so customers can find them."
        actions={
          <ButtonLink href="/admin/categories/new">
            <Plus className="size-4" />
            New category
          </ButtonLink>
        }
      />
      {typeof error === "string" && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      <TableCard>
        <Table>
          <THead>
            <tr>
              <Th>Name</Th>
              <Th>Slug</Th>
              <Th>Parent</Th>
              <Th>Products</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </THead>
          <TBody>
            {categories.length === 0 && <EmptyRow colSpan={5}>No categories yet.</EmptyRow>}
            {categories.map((category) => (
              <Tr key={category.id}>
                <Td className="font-medium text-slate-900">{category.name}</Td>
                <Td className="font-mono text-xs">{category.slug}</Td>
                <Td>{category.parent?.name ?? <span className="text-slate-400">—</span>}</Td>
                <Td>
                  <Badge tone={category._count.products > 0 ? "brand" : "slate"}>{category._count.products}</Badge>
                </Td>
                <Td>
                  <div className="flex items-center justify-end gap-1">
                    <ButtonLink
                      href={`/admin/categories/${category.id}`}
                      variant="ghost"
                      size="icon"
                      aria-label="Edit"
                      title="Edit"
                    >
                      <Pencil className="size-4" />
                    </ButtonLink>
                    <form action={deleteCategoryAction.bind(null, category.id)}>
                      <DeleteButton confirmMessage={`Delete category "${category.name}"?`} />
                    </form>
                  </div>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </TableCard>
    </>
  );
}
