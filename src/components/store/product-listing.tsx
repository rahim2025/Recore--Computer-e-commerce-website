import { PackageSearch } from "lucide-react";
import { FilterPanel } from "@/components/store/filter-panel";
import { ListingFilters } from "@/components/store/listing-filters";
import { Pagination } from "@/components/store/pagination";
import { ProductGrid } from "@/components/store/product-card";
import { SortSelect } from "@/components/store/sort-select";
import { storeHref } from "@/lib/store-url";
import { listBrandFacets, listStoreProducts } from "@/server/services/catalog";
import type { StoreListQuery } from "@/server/validation/catalog";

type Props = {
  basePath: string;
  query: StoreListQuery;
  /** Restricts the listing to these categories; omit to search the whole catalog. */
  categoryIds?: string[];
};

/** Filter sidebar + sort bar + product grid + pagination, shared by category and search pages. */
export async function ProductListing({ basePath, query, categoryIds }: Props) {
  const [{ items, total, page, pages }, brands] = await Promise.all([
    listStoreProducts(query, categoryIds),
    listBrandFacets(categoryIds),
  ]);

  const current = {
    q: query.q,
    brand: query.brand,
    minPrice: query.minPrice?.toString(),
    maxPrice: query.maxPrice?.toString(),
    inStock: query.inStock ? "1" : undefined,
    sort: query.sort === "newest" ? undefined : query.sort,
  };
  const activeFilters =
    query.brand.length + (query.minPrice !== undefined || query.maxPrice !== undefined ? 1 : 0) + (query.inStock ? 1 : 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <FilterPanel activeCount={activeFilters}>
          <ListingFilters action={basePath} query={query} brands={brands} />
        </FilterPanel>
      </aside>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-900">{total}</span> {total === 1 ? "product" : "products"}
          </p>
          {/* Sorting keeps the active filters by carrying them along as hidden fields. */}
          <form action={basePath} className="flex items-center gap-2">
            {query.q && <input type="hidden" name="q" value={query.q} />}
            {query.brand.map((slug) => (
              <input key={slug} type="hidden" name="brand" value={slug} />
            ))}
            {query.minPrice !== undefined && <input type="hidden" name="minPrice" value={query.minPrice} />}
            {query.maxPrice !== undefined && <input type="hidden" name="maxPrice" value={query.maxPrice} />}
            {query.inStock && <input type="hidden" name="inStock" value="1" />}
            <label htmlFor="sort" className="whitespace-nowrap text-sm text-slate-500">
              Sort by
            </label>
            <SortSelect defaultValue={query.sort} />
            <noscript>
              <button type="submit" className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                Go
              </button>
            </noscript>
          </form>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <PackageSearch className="size-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">No products found</p>
            <p className="mt-1 text-sm text-slate-500">Try removing a filter or searching for something else.</p>
          </div>
        ) : (
          <>
            <ProductGrid products={items} />
            <Pagination
              page={page}
              pages={pages}
              hrefFor={(target) => storeHref(basePath, current, { page: target > 1 ? String(target) : undefined })}
            />
          </>
        )}
      </section>
    </div>
  );
}
