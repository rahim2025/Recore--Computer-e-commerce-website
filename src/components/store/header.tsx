import { ChevronDown, Search, User } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { BrandWordmark } from "@/components/brand/brand";
import { getCurrentUser } from "@/lib/auth";
import { listStoreCategories } from "@/server/services/catalog";
import { CartLink } from "./cart/cart-link";

export function SiteHeaderShell({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="ReCore home" className="shrink-0">
          <BrandWordmark height={40} />
        </Link>
        <form action="/search" className="order-last flex w-full flex-1 sm:order-none sm:w-auto">
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              id="site-search"
              name="q"
              type="search"
              placeholder="Search laptops, processors, monitors…"
              className="w-full rounded-full border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
            />
          </div>
        </form>
        <div className="ml-auto flex items-center gap-1 sm:order-last sm:ml-0">
          <Suspense fallback={<AccountIcon href="/account/login" label="Account" />}>
            <AccountLink />
          </Suspense>
          <CartLink />
        </div>
      </div>
      {children}
    </header>
  );
}

function AccountIcon({ href, label, text }: { href: string; label: string; text?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
    >
      <User className="size-5" />
      {text && <span className="hidden max-w-28 truncate sm:inline">{text}</span>}
    </Link>
  );
}

async function AccountLink() {
  const user = await getCurrentUser();
  return user ? (
    <AccountIcon href="/account" label="My account" text={user.name.split(" ")[0]} />
  ) : (
    <AccountIcon href="/account/login" label="Sign in" text="Sign in" />
  );
}

const navLink =
  "flex items-center gap-1 border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:border-brand-500 hover:text-brand-700";

export async function CategoryNav() {
  const categories = (await listStoreCategories()).filter((category) => category.count > 0);
  if (categories.length === 0) return null;

  return (
    <nav aria-label="Categories" className="border-t border-slate-100">
      <ul className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:overflow-visible">
        <li className="shrink-0">
          <Link href="/search" className={navLink}>
            All products
          </Link>
        </li>
        {categories.map((category) => (
          <li key={category.id} className="group relative shrink-0">
            <Link href={`/category/${category.slug}`} className={navLink}>
              {category.name}
              {category.children.length > 0 && <ChevronDown className="size-3.5 text-slate-400" />}
            </Link>
            {category.children.length > 0 && (
              <ul className="invisible absolute left-0 top-full z-40 min-w-52 rounded-xl border border-slate-200 bg-white p-1.5 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                {category.children
                  .filter((child) => child.count > 0)
                  .map((child) => (
                    <li key={child.id}>
                      <Link
                        href={`/category/${child.slug}`}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                      >
                        {child.name}
                        <span className="text-xs text-slate-400">{child.count}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
