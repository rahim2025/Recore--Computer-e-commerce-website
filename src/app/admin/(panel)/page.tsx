import { FolderTree, Package, Plus, ShoppingCart, Tags, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats } from "@/server/services/stats";

// Admin pages read the session per request, so they cannot be instant navigations.
export const instant = false;

type Stat = { label: string; value: number; detail: string; icon: LucideIcon; tint: string; href?: string };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const stats = await getDashboardStats();

  const cards: Stat[] = [
    {
      label: "Products",
      value: stats.products,
      detail: `${stats.activeProducts} visible in the shop`,
      icon: Package,
      tint: "bg-brand-50 text-brand-600",
      href: "/admin/products",
    },
    {
      label: "Categories",
      value: stats.categories,
      detail: "Organize your catalog",
      icon: FolderTree,
      tint: "bg-sky-50 text-sky-600",
      href: "/admin/categories",
    },
    {
      label: "Brands",
      value: stats.brands,
      detail: "Manufacturers you sell",
      icon: Tags,
      tint: "bg-brand-50 text-brand-600",
      href: "/admin/brands",
    },
    {
      label: "Pending orders",
      value: stats.pendingOrders,
      detail: "Waiting for confirmation",
      icon: ShoppingCart,
      tint: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${admin.name.split(" ")[0]}`}
        description="Here's what's happening in your shop today."
        actions={
          <ButtonLink href="/admin/products/new">
            <Plus className="size-4" />
            Add product
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, detail, icon: Icon, tint, href }) => {
          const body = (
            <div className="flex items-start justify-between gap-3 p-5">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{detail}</p>
              </div>
              <span className={`flex size-10 items-center justify-center rounded-lg ${tint}`}>
                <Icon className="size-5" />
              </span>
            </div>
          );
          const className = "rounded-xl border border-slate-200 bg-white shadow-sm transition";
          return href ? (
            <Link key={label} href={href} className={`${className} hover:border-brand-300 hover:shadow-md`}>
              {body}
            </Link>
          ) : (
            <div key={label} className={className}>
              {body}
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card
          title="Low stock"
          description="Active products with 5 or fewer units"
          padded={false}
          className="lg:col-span-2"
        >
          {stats.lowStock.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">Everything is well stocked.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.lowStock.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 text-sm transition hover:bg-slate-50"
                  >
                    <span className="truncate font-medium text-slate-800">{product.name}</span>
                    <Badge tone={product.stock === 0 ? "red" : "amber"}>
                      {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Quick actions">
          <div className="grid gap-2">
            <ButtonLink href="/admin/products/new" variant="secondary" className="justify-start">
              <Package className="size-4 text-slate-500" />
              New product
            </ButtonLink>
            <ButtonLink href="/admin/categories/new" variant="secondary" className="justify-start">
              <FolderTree className="size-4 text-slate-500" />
              New category
            </ButtonLink>
            <ButtonLink href="/admin/brands/new" variant="secondary" className="justify-start">
              <Tags className="size-4 text-slate-500" />
              New brand
            </ButtonLink>
          </div>
        </Card>
      </div>
    </>
  );
}
