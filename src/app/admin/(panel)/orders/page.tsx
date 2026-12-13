import { ChevronLeft, ChevronRight, Eye, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { PageHeader } from "@/components/admin/page-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { EmptyRow, Table, TableCard, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { cn } from "@/lib/cn";
import { requireAdmin } from "@/lib/auth";
import { storeHref } from "@/lib/store-url";
import { countOrdersByStatus, listOrders } from "@/server/services/orders";
import { formatPrice } from "@/server/utils/money";
import { ORDER_STATUS_LABELS } from "@/server/utils/order-status";
import { orderListQuerySchema } from "@/server/validation/order";

export const metadata: Metadata = { title: "Orders" };
export const instant = false;

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
const STATUSES = Object.keys(ORDER_STATUS_LABELS) as Array<keyof typeof ORDER_STATUS_LABELS>;

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const query = orderListQuerySchema.parse(await searchParams);

  const [{ items, total, page, pages }, counts] = await Promise.all([listOrders(query), countOrdersByStatus()]);
  const current = { q: query.q, status: query.status };
  const allCount = [...counts.values()].reduce((sum, n) => sum + n, 0);

  const tabs = [
    { label: "All", status: undefined, count: allCount },
    ...STATUSES.map((status) => ({ label: ORDER_STATUS_LABELS[status], status, count: counts.get(status) ?? 0 })),
  ];

  return (
    <>
      <PageHeader title="Orders" description={`${total} order${total === 1 ? "" : "s"}`} />

      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={storeHref("/admin/orders", current, { status: tab.status, page: undefined })}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
              query.status === tab.status
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
            )}
          >
            {tab.label} <span className="opacity-70">{tab.count}</span>
          </Link>
        ))}
      </div>

      <form className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        {query.status && <input type="hidden" name="status" value={query.status} />}
        <div className="min-w-48 flex-1">
          <Input name="q" defaultValue={query.q} placeholder="Order number, name or phone" leading={<Search className="size-4" />} />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
        {query.q && (
          <ButtonLink href={storeHref("/admin/orders", { status: query.status })} variant="ghost">
            Reset
          </ButtonLink>
        )}
      </form>

      <TableCard>
        <Table>
          <THead>
            <tr>
              <Th>Order</Th>
              <Th>Customer</Th>
              <Th>Placed</Th>
              <Th>Total</Th>
              <Th>Status</Th>
              <Th className="text-right">View</Th>
            </tr>
          </THead>
          <TBody>
            {items.length === 0 && <EmptyRow colSpan={6}>No orders found.</EmptyRow>}
            {items.map((order) => (
              <Tr key={order.id}>
                <Td>
                  <Link href={`/admin/orders/${order.id}`} className="font-semibold text-slate-900 hover:text-brand-600">
                    #{order.number}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {order._count.items} item{order._count.items === 1 ? "" : "s"}
                  </p>
                </Td>
                <Td>
                  <p className="font-medium text-slate-900">{order.customerName}</p>
                  <p className="text-xs text-slate-500">{order.phone}</p>
                </Td>
                <Td>{dateFormat.format(order.createdAt)}</Td>
                <Td className="font-semibold text-slate-900">{formatPrice(order.total)}</Td>
                <Td>
                  <OrderStatusBadge status={order.status} />
                </Td>
                <Td>
                  <div className="flex justify-end">
                    <ButtonLink href={`/admin/orders/${order.id}`} variant="ghost" size="icon" aria-label="View order" title="View">
                      <Eye className="size-4" />
                    </ButtonLink>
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
                <ButtonLink href={storeHref("/admin/orders", current, { page: String(page - 1) })} variant="secondary" size="sm">
                  <ChevronLeft className="size-4" />
                  Previous
                </ButtonLink>
              )}
              {page < pages && (
                <ButtonLink href={storeHref("/admin/orders", current, { page: String(page + 1) })} variant="secondary" size="sm">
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
