import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { claimOrderAction } from "@/app/(store)/account/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { NotFoundError } from "@/server/errors";
import { getOrder } from "@/server/services/orders";
import { formatPrice } from "@/server/utils/money";
import { ORDER_STATUS_LABELS } from "@/server/utils/order-status";

export const metadata: Metadata = { title: "Order confirmation", robots: { index: false, follow: false } };
export const instant = false;

export default async function OrderConfirmationPage({ params }: PageProps<"/order/[id]">) {
  const { id } = await params;
  const order = await getOrder(id).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });

  const user = await getCurrentUser();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">Thank you, {order.customerName}!</h1>
        <p className="mt-1 text-slate-600">
          Your order <span className="font-semibold">#{order.number}</span> has been received. We will call{" "}
          <span className="font-semibold">{order.phone}</span> to confirm it.
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Status: {ORDER_STATUS_LABELS[order.status]} · Save this page&apos;s link to check on your order.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Items</h2>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-2.5">
              <span className="text-slate-700">
                {item.name} <span className="text-slate-400">× {item.quantity}</span>
              </span>
              <span className="font-medium text-slate-900">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Delivery</dt>
            <dd>{formatPrice(order.shippingFee)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold text-slate-900">
            <dt>Total (cash on delivery)</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
        <h2 className="font-semibold text-slate-900">Delivery address</h2>
        <p className="mt-2 text-slate-600">
          {order.customerName}
          <br />
          {order.address}, {order.city}
        </p>
      </section>

      {!order.userId && (
        <section className="rounded-2xl border border-brand-100 bg-brand-50 p-5 text-sm">
          {user ? (
            <form action={claimOrderAction.bind(null, order.id)} className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-slate-700">Keep this order in your account so you can find it later.</p>
              <Button type="submit" size="sm">
                Add to my account
              </Button>
            </form>
          ) : (
            <p className="text-slate-700">
              Want to track this order later?{" "}
              <a
                href={`/account/register?next=${encodeURIComponent(`/order/${order.id}`)}`}
                className="font-medium text-brand-700 underline"
              >
                Create an account
              </a>{" "}
              or{" "}
              <a
                href={`/account/login?next=${encodeURIComponent(`/order/${order.id}`)}`}
                className="font-medium text-brand-700 underline"
              >
                sign in
              </a>
              , then add it from this page.
            </p>
          )}
        </section>
      )}

      <div className="text-center">
        <ButtonLink href="/" variant="secondary">
          Continue shopping
        </ButtonLink>
      </div>
    </div>
  );
}
