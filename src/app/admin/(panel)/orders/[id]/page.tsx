import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { PageHeader } from "@/components/admin/page-header";
import { SubmitButton } from "@/components/admin/submit-button";
import { Alert } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth";
import { NotFoundError } from "@/server/errors";
import { getOrder } from "@/server/services/orders";
import { formatPrice } from "@/server/utils/money";
import { nextStatuses, ORDER_STATUS_LABELS } from "@/server/utils/order-status";
import { updateOrderStatusAction } from "../actions";

export const metadata: Metadata = { title: "Order" };
export const instant = false;

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Dhaka" });

export default async function OrderDetailPage({ params, searchParams }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const error = typeof query.error === "string" ? query.error : undefined;

  const order = await getOrder(id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const actions = nextStatuses(order.status);

  return (
    <>
      <PageHeader
        title={`Order #${order.number}`}
        description={`Placed ${dateFormat.format(order.createdAt)}`}
        back={{ href: "/admin/orders", label: "Orders" }}
        actions={<OrderStatusBadge status={order.status} />}
      />

      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Card title="Items" padded={false}>
            <ul className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                  <span className="text-slate-800">
                    {item.name} <span className="text-slate-400">× {item.quantity}</span>
                    <span className="block text-xs text-slate-500">{formatPrice(item.price)} each</span>
                  </span>
                  <span className="font-medium text-slate-900">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-slate-100 px-5 py-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Delivery</dt>
                <dd>{formatPrice(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold text-slate-900">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Update status">
            {actions.length === 0 ? (
              <p className="text-sm text-slate-500">This order is {ORDER_STATUS_LABELS[order.status].toLowerCase()} and can no longer change.</p>
            ) : (
              <div className="space-y-2">
                {actions.map((status) => (
                  <form key={status} action={updateOrderStatusAction.bind(null, order.id, status)}>
                    <SubmitButton
                      pendingText="Updating…"
                      className={status === "CANCELLED" ? "w-full bg-red-600 hover:bg-red-700" : "w-full"}
                    >
                      {status === "CANCELLED" ? "Cancel order" : `Mark as ${ORDER_STATUS_LABELS[status].toLowerCase()}`}
                    </SubmitButton>
                  </form>
                ))}
                <p className="text-xs text-slate-500">Cancelling returns the items to stock.</p>
              </div>
            )}
          </Card>

          <Card title="Customer">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Name</dt>
                <dd className="font-medium text-slate-900">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Phone</dt>
                <dd>
                  <a href={`tel:${order.phone}`} className="font-medium text-brand-600 hover:underline">
                    {order.phone}
                  </a>
                </dd>
              </div>
              {order.email && (
                <div>
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="text-slate-900">{order.email}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-slate-500">Delivery address</dt>
                <dd className="text-slate-900">
                  {order.address}, {order.city}
                </dd>
              </div>
            </dl>
          </Card>

          <Card title="Payment">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{order.paymentMethod === "COD" ? "Cash on delivery" : order.paymentMethod}</span>
              <Badge tone={order.paymentStatus === "PAID" ? "green" : "amber"}>{order.paymentStatus}</Badge>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
