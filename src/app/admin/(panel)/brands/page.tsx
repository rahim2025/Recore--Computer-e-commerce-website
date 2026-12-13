import { Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/form";
import { EmptyRow, Table, TableCard, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { listBrands } from "@/server/services/brands";
import { deleteBrandAction } from "./actions";

export const metadata: Metadata = { title: "Brands" };
export const instant = false;

export default async function BrandsPage({ searchParams }: PageProps<"/admin/brands">) {
  await requireAdmin();
  const { error } = await searchParams;
  const brands = await listBrands();

  return (
    <>
      <PageHeader
        title="Brands"
        description="The manufacturers you sell."
        actions={
          <ButtonLink href="/admin/brands/new">
            <Plus className="size-4" />
            New brand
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
              <Th>Products</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </THead>
          <TBody>
            {brands.length === 0 && <EmptyRow colSpan={4}>No brands yet.</EmptyRow>}
            {brands.map((brand) => (
              <Tr key={brand.id}>
                <Td className="font-medium text-slate-900">{brand.name}</Td>
                <Td className="font-mono text-xs">{brand.slug}</Td>
                <Td>
                  <Badge tone={brand._count.products > 0 ? "brand" : "slate"}>{brand._count.products}</Badge>
                </Td>
                <Td>
                  <div className="flex items-center justify-end gap-1">
                    <ButtonLink
                      href={`/admin/brands/${brand.id}`}
                      variant="ghost"
                      size="icon"
                      aria-label="Edit"
                      title="Edit"
                    >
                      <Pencil className="size-4" />
                    </ButtonLink>
                    <form action={deleteBrandAction.bind(null, brand.id)}>
                      <DeleteButton confirmMessage={`Delete brand "${brand.name}"?`} />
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
