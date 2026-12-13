import { ChevronLeft, ChevronRight, ImageOff, Pencil, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Alert, Input, Select } from "@/components/ui/form";
import { EmptyRow, Table, TableCard, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { listBrandOptions } from "@/server/services/brands";
import { listCategoryOptions } from "@/server/services/categories";
import { listProducts } from "@/server/services/products";
import { productListQuerySchema } from "@/server/validation/product";
import { deleteProductAction } from "./actions";

export const metadata: Metadata = { title: "Products" };
export const instant = false;

const taka = new Intl.NumberFormat("en-BD");

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <Badge tone="red">Out of stock</Badge>;
  if (stock <= 5) return <Badge tone="amber">{stock} left</Badge>;
  return <span className="text-slate-700">{stock}</span>;
}

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin();
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : undefined;

  // Malformed URLs (e.g. a repeated ?q=) fall back to the default, unfiltered list.
  const parsedQuery = productListQuerySchema.safeParse({
    q: params.q,
    categoryId: params.categoryId,
    brandId: params.brandId,
    page: params.page,
  });
  const query = parsedQuery.success ? parsedQuery.data : productListQuerySchema.parse({});

  const [{ items, total, page, pages }, categories, brands] = await Promise.all([
    listProducts(query),
    listCategoryOptions(),
    listBrandOptions(),
  ]);

  const filtered = Boolean(query.q || query.categoryId || query.brandId);
  const pageHref = (target: number) => {
    const search = new URLSearchParams();
    if (query.q) search.set("q", query.q);
    if (query.categoryId) search.set("categoryId", query.categoryId);
    if (query.brandId) search.set("brandId", query.brandId);
    search.set("page", String(target));
    return `/admin/products?${search}`;
  };

  return (
    <>
      <PageHeader
        title="Products"
        description={`${total} product${total === 1 ? "" : "s"}${filtered ? " match your filters" : " in your catalog"}`}
        actions={
          <ButtonLink href="/admin/products/new">
            <Plus className="size-4" />
            Add product
          </ButtonLink>
        }
      />

      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      <form className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="min-w-48 flex-1">
          <Input
            name="q"
            defaultValue={query.q}
            placeholder="Search by name or SKU"
            leading={<Search className="size-4" />}
          />
        </div>
        <Select name="categoryId" defaultValue={query.categoryId ?? ""} className="w-auto max-w-52">
          <option value="">All categories</option>
          {categories.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select name="brandId" defaultValue={query.brandId ?? ""} className="w-auto max-w-44">
          <option value="">All brands</option>
          {brands.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
        {filtered && (
          <ButtonLink href="/admin/products" variant="ghost">
            Reset
          </ButtonLink>
        )}
      </form>

      <TableCard>
        <Table>
          <THead>
            <tr>
              <Th>Product</Th>
              <Th>Category</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </THead>
          <TBody>
            {items.length === 0 && <EmptyRow colSpan={6}>No products found.</EmptyRow>}
            {items.map((product) => (
              <Tr key={product.id}>
                <Td>
                  <div className="flex items-center gap-4">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0]}
                        alt=""
                        width={64}
                        height={64}
                        unoptimized
                        className="size-16 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-contain"
                      />
                    ) : (
                      <span className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                        <ImageOff className="size-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="max-w-xs truncate font-medium text-slate-900">{product.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {product.brand.name} · <span className="font-mono">{product.sku}</span>
                      </p>
                    </div>
                  </div>
                </Td>
                <Td>{product.category.name}</Td>
                <Td>
                  {product.salePrice !== null ? (
                    <div>
                      <p className="font-semibold text-slate-900">৳{taka.format(product.salePrice)}</p>
                      <p className="text-xs text-slate-400 line-through">৳{taka.format(product.price)}</p>
                    </div>
                  ) : (
                    <p className="font-semibold text-slate-900">৳{taka.format(product.price)}</p>
                  )}
                </Td>
                <Td>
                  <StockBadge stock={product.stock} />
                </Td>
                <Td>
                  <Badge tone={product.isActive ? "green" : "slate"}>{product.isActive ? "Active" : "Hidden"}</Badge>
                </Td>
                <Td>
                  <div className="flex items-center justify-end gap-1">
                    <ButtonLink
                      href={`/admin/products/${product.id}`}
                      variant="ghost"
                      size="icon"
                      aria-label="Edit"
                      title="Edit"
                    >
                      <Pencil className="size-4" />
                    </ButtonLink>
                    <form action={deleteProductAction.bind(null, product.id)}>
                      <DeleteButton confirmMessage={`Delete product "${product.name}"?`} />
                    </form>
                  </div>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>

        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
            <span>
              Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              {page > 1 && (
                <ButtonLink href={pageHref(page - 1)} variant="secondary" size="sm">
                  <ChevronLeft className="size-4" />
                  Previous
                </ButtonLink>
              )}
              {page < pages && (
                <ButtonLink href={pageHref(page + 1)} variant="secondary" size="sm">
                  Next
                  <ChevronRight className="size-4" />
                </ButtonLink>
              )}
            </div>
          </div>
        )}
      </TableCard>
    </>
  );
}
