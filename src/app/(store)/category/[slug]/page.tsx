import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { categoryIcon } from "@/components/store/category-icon";
import { ListingHeader } from "@/components/store/listing-header";
import { ProductListing } from "@/components/store/product-listing";
import { NotFoundError } from "@/server/errors";
import { getStoreCategory } from "@/server/services/catalog";
import { storeListQuerySchema } from "@/server/validation/catalog";

export const instant = false;

async function loadCategory(slug: string) {
  return getStoreCategory(slug).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await loadCategory(slug);
  return { title: category.name };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const query = storeListQuerySchema.parse(await searchParams);
  const { category, path, categoryIds } = await loadCategory(slug);

  return (
    <>
      <Breadcrumbs
        items={path.map((node, index) => ({
          label: node.name,
          href: index < path.length - 1 ? `/category/${node.slug}` : undefined,
        }))}
      />
      <ListingHeader
        icon={categoryIcon(category.slug)}
        title={category.name}
        description={`${category.count} ${category.count === 1 ? "product" : "products"}`}
      >
        {category.children.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {category.children.map((child) => (
              <li key={child.id}>
                <Link
                  href={`/category/${child.slug}`}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                >
                  {child.name} <span className="text-slate-400">{child.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </ListingHeader>
      <ProductListing basePath={`/category/${slug}`} query={query} categoryIds={categoryIds} />
    </>
  );
}
