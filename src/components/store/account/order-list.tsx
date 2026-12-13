import { PackageOpen } from "lucide-react";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { ButtonLink } from "@/components/ui/button";
import type { OrderStatus } from "@/generated/prisma/client";
import { formatPrice } from "@/server/utils/money";

type OrderRow = {
  id: string;
  number: number;
  status: OrderStatus;
  total: number;
  createdAt: Date;
  _count: { items: number };
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

export function OrderList({ orders }: { orders: OrderRow[] }) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <PackageOpen className="size-9 text-slate-300" />
        <p className="mt-3 font-medium text-slate-700">No orders yet</p>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Ordered before as a guest? Open your order confirmation link and choose “Add to my account”.
        </p>
        <ButtonLink href="/search" className="mt-4">
          Start shopping
        </ButtonLink>
      </div>
    );
  }

  return (
    <ul className="-mx-2 divide-y divide-slate-100">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/order/${order.id}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50"
          >
            <div>
              <p className="font-semibold text-slate-900">#{order.number}</p>
              <p className="text-xs text-slate-500">
                {dateFormat.format(order.createdAt)} · {order._count.items} item{order._count.items === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <OrderStatusBadge status={order.status} />
              <span className="w-24 text-right text-sm font-semibold text-slate-900">{formatPrice(order.total)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
