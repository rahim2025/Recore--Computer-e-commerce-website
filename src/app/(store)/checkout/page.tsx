import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutView } from "@/components/store/cart/checkout-view";
import { getCurrentUser } from "@/lib/auth";
import { listAddresses } from "@/server/services/addresses";
import { getLatestShipping } from "@/server/services/customers";

export const metadata: Metadata = { title: "Checkout" };
export const instant = false;

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const addresses = user ? await listAddresses(user.id) : [];
  // Without saved addresses, fall back to where the last order went.
  const shipping = user && addresses.length === 0 ? await getLatestShipping(user.id) : null;

  return (
    <>
      <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900">Checkout</h1>
      <p className="mb-6 text-sm text-slate-500">
        {user ? (
          <>Ordering as {user.name}. This order will appear in your account.</>
        ) : (
          <>
            No account needed.{" "}
            <Link href="/account/login?next=%2Fcheckout" className="font-medium text-brand-600 hover:underline">
              Sign in
            </Link>{" "}
            to use your saved details.
          </>
        )}
      </p>
      <CheckoutView
        addresses={addresses}
        defaults={
          user
            ? {
                customerName: user.name,
                phone: user.phone ?? "",
                email: user.email,
                address: shipping?.address ?? "",
                city: shipping?.city ?? "",
              }
            : undefined
        }
      />
    </>
  );
}
