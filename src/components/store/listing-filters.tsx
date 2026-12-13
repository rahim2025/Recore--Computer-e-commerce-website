import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import type { StoreListQuery } from "@/server/validation/catalog";

type Props = {
  /** Where the form submits: the current category or search page. */
  action: string;
  query: StoreListQuery;
  brands: Array<{ name: string; slug: string }>;
};

const checkbox = "size-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500";

/** Plain GET form: filters live in the URL, so they work without JavaScript and can be shared. */
export function ListingFilters({ action, query, brands }: Props) {
  const active =
    query.brand.length > 0 || query.minPrice !== undefined || query.maxPrice !== undefined || query.inStock;

  return (
    <form action={action} className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {query.sort !== "newest" && <input type="hidden" name="sort" value={query.sort} />}

      <fieldset className="p-5">
        <legend className="mb-3 text-sm font-semibold text-slate-900">Price (৳)</legend>
        <div className="flex items-center gap-2">
          <Input name="minPrice" type="number" min={0} placeholder="Min" defaultValue={query.minPrice} />
          <span className="text-slate-400">–</span>
          <Input name="maxPrice" type="number" min={0} placeholder="Max" defaultValue={query.maxPrice} />
        </div>
      </fieldset>

      <div className="p-5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800">
          <input type="checkbox" name="inStock" value="1" defaultChecked={query.inStock} className={checkbox} />
          In stock only
        </label>
      </div>

      {brands.length > 0 && (
        <fieldset className="p-5">
          <legend className="mb-3 text-sm font-semibold text-slate-900">Brand</legend>
          <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
            {brands.map((brand) => (
              <label key={brand.slug} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="brand"
                  value={brand.slug}
                  defaultChecked={query.brand.includes(brand.slug)}
                  className={checkbox}
                />
                {brand.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex gap-2 p-5">
        <Button type="submit" className="flex-1">
          Apply filters
        </Button>
        {active && (
          <ButtonLink href={query.q ? `${action}?q=${encodeURIComponent(query.q)}` : action} variant="secondary">
            Clear
          </ButtonLink>
        )}
      </div>
    </form>
  );
}
