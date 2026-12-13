import { ArrowRight, BadgeCheck, Phone, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { categoryIcon } from "@/components/store/category-icon";
import { ProductGrid } from "@/components/store/product-card";
import { site } from "@/lib/site";
import { getHomeProducts, listStoreCategories } from "@/server/services/catalog";

export const instant = false;

const perks = [
  { icon: ShieldCheck, title: "Test before you buy", text: "Visit us and check the part in person." },
  { icon: BadgeCheck, title: "Warranty on selected parts", text: "Up to 1 year on tested items." },
  { icon: Truck, title: "Delivery across Bangladesh", text: "Order online and we ship to your door." },
];

function SectionHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between">
      <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-slate-900">
        <span aria-hidden className="h-6 w-1 rounded-full bg-brand-500" />
        {title}
      </h2>
      {href && (
        <Link href={href} className="group flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
          View all <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [categories, { newArrivals, deals }] = await Promise.all([listStoreCategories(), getHomeProducts()]);
  // The most specific categories that actually have products, for the hero links and the tiles.
  const leafCategories = categories
    .filter((category) => category.count > 0)
    .flatMap((category) => (category.children.length > 0 ? category.children.filter((child) => child.count > 0) : [category]));
  const quickLinks = leafCategories.slice(0, 6);
  const tiles = leafCategories.slice(0, 8);

  return (
    <div className="space-y-14">
      <section className="relative isolate overflow-hidden rounded-3xl bg-navy-950 text-white shadow-xl shadow-navy-950/20">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 -z-10 size-96 rounded-full bg-brand-600/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-64 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
        {/* Artwork fades into the dark background; dimmed on phones so the text stays readable. */}
        <Image
          src="/brand/hero-art.webp"
          alt=""
          width={705}
          height={667}
          priority
          unoptimized
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-auto max-w-none opacity-30 [-webkit-mask-image:linear-gradient(to_right,transparent,black_40%)] [mask-image:linear-gradient(to_right,transparent,black_40%)] sm:opacity-100"
        />

        <div className="relative max-w-xl px-6 py-12 sm:px-12 sm:py-20 lg:max-w-2xl lg:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-300">
            PC Components <span className="px-1 text-sky-500">|</span> Gadgets
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Buy, Sell &amp;{" "}
            <span className="bg-gradient-to-r from-sky-300 to-brand-500 bg-clip-text text-transparent">Upgrade</span> Your PC
          </h1>
          <p className="mt-5 max-w-md text-slate-300">Find the right hardware and take your setup to the next level.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/search"
              className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-400"
            >
              Shop now
            </Link>
            <a
              href="#categories"
              className="rounded-lg border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
            >
              Shop by category
            </a>
          </div>
          {quickLinks.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2">
              {quickLinks.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1.5 text-sm text-sky-100 transition hover:border-sky-300 hover:bg-sky-400/20"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {perks.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4 p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Icon className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-slate-900">{title}</p>
              <p className="text-sm text-slate-500">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {tiles.length > 0 && (
        <section id="categories" className="scroll-mt-40">
          <SectionHeading title="Shop by category" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {tiles.map((category) => {
              const Icon = categoryIcon(category.slug);
              return (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-600/10"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-brand-300 transition group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="size-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-slate-900">{category.name}</span>
                    <span className="block text-sm text-slate-500">
                      {category.count} {category.count === 1 ? "product" : "products"}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {deals.length > 0 && (
        <section>
          <SectionHeading title="Hot deals" href="/search?sort=price-asc" />
          <ProductGrid products={deals} />
        </section>
      )}

      <section>
        <SectionHeading title="New arrivals" href="/search" />
        {newArrivals.length > 0 ? (
          <ProductGrid products={newArrivals} />
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Products will appear here once they are added in the admin panel.
          </p>
        )}
      </section>

      <section className="relative isolate overflow-hidden rounded-3xl bg-navy-900 px-6 py-10 text-white sm:px-12">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 -z-10 size-72 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Selling or upgrading your PC?</h2>
            <p className="mt-2 text-slate-300">
              We buy, sell and upgrade PCs, GPUs and components. Call or message us to talk it through.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={site.phoneHref}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-400"
            >
              <Phone className="size-4" />
              {site.phone}
            </a>
            <a
              href={site.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Message on Facebook
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
