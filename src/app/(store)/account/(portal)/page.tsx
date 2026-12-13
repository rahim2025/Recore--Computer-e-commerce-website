import { MapPin, Package, Truck, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AccountHeading, AccountSection } from "@/components/store/account/account-section";
import { OrderList } from "@/components/store/account/order-list";
import { requireUser } from "@/lib/auth";
import { listAddresses } from "@/server/services/addresses";
import { getOrderSummary, listCustomerOrders } from "@/server/services/customers";
import { formatPrice } from "@/server/utils/money";
import { DELIVERY_AREAS } from "@/server/utils/shipping";

export const metadata: Metadata = { title: "My account" };
export const instant = false;

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        {icon}
      </span>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

export default async function AccountOverviewPage() {
  const user = await requireUser();
  const [summary, orders, addresses] = await Promise.all([
    getOrderSummary(user.id),
    listCustomerOrders(user.id),
    listAddresses(user.id),
  ]);
  const defaultAddress = addresses.find((address) => address.isDefault);

  return (
    <>
      <AccountHeading title={`Hi, ${user.name.split(" ")[0]}`} description="Here is a quick look at your account." />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={<Package className="size-5" />} label="Total orders" value={String(summary.total)} />
        <Stat icon={<Truck className="size-5" />} label="In progress" value={String(summary.inProgress)} />
        <Stat icon={<Wallet className="size-5" />} label="Total spent" value={formatPrice(summary.spent)} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_20rem]">
        <AccountSection
          title="Recent orders"
          action={
            orders.length > 3 && (
              <Link href="/account/orders" className="text-sm font-medium text-brand-600 hover:underline">
                View all
              </Link>
            )
          }
        >
          <OrderList orders={orders.slice(0, 3)} />
        </AccountSection>

        <AccountSection
          title="Default address"
          action={
            <Link href="/account/addresses" className="text-sm font-medium text-brand-600 hover:underline">
              Manage
            </Link>
          }
        >
          {defaultAddress ? (
            <div className="flex gap-3 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
              <div className="text-slate-600">
                <p className="font-medium text-slate-900">{defaultAddress.recipient}</p>
                <p>{defaultAddress.phone}</p>
                <p className="mt-1">
                  {defaultAddress.address}, {defaultAddress.city}
                </p>
                <p className="mt-1 text-xs text-slate-400">{DELIVERY_AREAS[defaultAddress.area].label}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No saved address yet.{" "}
              <Link href="/account/addresses/new" className="font-medium text-brand-600 hover:underline">
                Add one
              </Link>{" "}
              to check out faster.
            </p>
          )}
        </AccountSection>
      </div>
    </>
  );
}
