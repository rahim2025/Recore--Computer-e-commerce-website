import { Check, Phone, ShieldCheck, Truck, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/store/cart/add-to-cart";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductGrid } from "@/components/store/product-card";
import { ProductGallery } from "@/components/store/product-gallery";
import { Price } from "@/components/store/price";
import { site } from "@/lib/site";
import { NotFoundError } from "@/server/errors";
import { getStoreProduct, listRelatedProducts } from "@/server/services/catalog";

export const instant = false;

function loadProduct(slug: string) {
  return getStoreProduct(slug).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
  return {
    title: product.name,
    description: product.description?.slice(0, 160) ?? undefined,
    openGraph: product.images[0] ? { images: [product.images[0]] } : undefined,
  };
}

function StockPill({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
        <X className="size-3.5" /> Out of stock
      </span>
    );
  }
  const low = stock <= 5;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        low ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"
      }`}
    >
      <Check className="size-3.5" /> {low ? `Only ${stock} left` : "In stock"}
    </span>
  );
}

const assurances = [
  { icon: ShieldCheck, text: "Test it in person before you buy" },
  { icon: Truck, text: "Delivery across Bangladesh" },
];

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  const related = await listRelatedProducts(product.id, product.categoryId);
  const specs = Object.entries(product.specs);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: product.category.name, href: `/category/${product.category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <ProductGallery images={product.images} name={product.name} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
            <Link
              href={`/search?brand=${product.brand.slug}`}
              className="text-xs font-semibold uppercase tracking-wider text-brand-600 hover:text-brand-700"
            >
              {product.brand.name}
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{product.name}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <StockPill stock={product.stock} />
              <span className="text-xs text-slate-400">SKU {product.sku}</span>
            </div>

            <div className="mt-6">
              <Price price={product.price} salePrice={product.salePrice} size="lg" />
            </div>

            <div className="mt-6">
              <AddToCart productId={product.id} stock={product.stock} />
            </div>

            <ul className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              {assurances.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Icon className="size-4" />
                  </span>
                  {text}
                </li>
              ))}
              <li className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Phone className="size-4" />
                </span>
                <span>
                  Questions? Call{" "}
                  <a href={site.phoneHref} className="font-semibold text-brand-600 hover:text-brand-700">
                    {site.phone}
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {(product.description || specs.length > 0) && (
        <div className={`mt-10 grid items-start gap-6 ${product.description && specs.length > 0 ? "lg:grid-cols-2" : ""}`}>
          {product.description && (
            <section className="rounded-2xl border border-slate-200 bg-white">
              <h2 className="border-b border-slate-100 px-6 py-4 text-lg font-bold text-slate-900">About this product</h2>
              <p className="whitespace-pre-line px-6 py-5 leading-relaxed text-slate-600">{product.description}</p>
            </section>
          )}
          {specs.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white">
              <h2 className="border-b border-slate-100 px-6 py-4 text-lg font-bold text-slate-900">Specifications</h2>
              <dl className="divide-y divide-slate-100">
                {specs.map(([key, value]) => (
                  <div key={key} className="grid grid-cols-5 gap-4 px-6 py-3 text-sm">
                    <dt className="col-span-2 text-slate-500">{key}</dt>
                    <dd className="col-span-3 font-medium text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold tracking-tight text-slate-900">
            <span aria-hidden className="h-6 w-1 rounded-full bg-brand-500" />
            Related products
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
