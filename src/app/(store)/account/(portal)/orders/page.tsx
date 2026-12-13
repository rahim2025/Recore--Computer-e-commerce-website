import type { Metadata } from "next";
import { AccountHeading, AccountSection } from "@/components/store/account/account-section";
import { OrderList } from "@/components/store/account/order-list";
import { requireUser } from "@/lib/auth";
import { listCustomerOrders } from "@/server/services/customers";

export const metadata: Metadata = { title: "My orders" };
export const instant = false;

export default async function AccountOrdersPage() {
  const user = await requireUser("/account/orders");
  const orders = await listCustomerOrders(user.id);

  return (
    <>
      <AccountHeading title="My orders" description="Select an order to see its items and delivery details." />
      <AccountSection>
        <OrderList orders={orders} />
      </AccountSection>
    </>
  );
}
