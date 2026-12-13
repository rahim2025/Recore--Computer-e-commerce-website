"use client";

import { Banknote, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { type PlaceOrderState, placeOrderAction } from "@/app/(store)/checkout/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { ButtonLink } from "@/components/ui/button";
import { Alert, Field, Input, Textarea } from "@/components/ui/form";
import { cn } from "@/lib/cn";
import { clearCart, useCart } from "@/lib/cart-store";
import type { SavedAddress } from "@/server/services/addresses";
import { DELIVERY_AREAS, type DeliveryArea } from "@/server/utils/shipping";
import { formatPrice } from "@/server/utils/money";
import { useCartLines } from "./use-cart-lines";

export type CheckoutDefaults = Partial<Record<"customerName" | "phone" | "email" | "address" | "city", string>>;

export function CheckoutView({ defaults, addresses = [] }: { defaults?: CheckoutDefaults; addresses?: SavedAddress[] }) {
  const router = useRouter();
  const cart = useCart();
  const { lines, subtotal, loading, isEmpty, refresh } = useCartLines();
  const [state, formAction] = useActionState<PlaceOrderState, FormData>(placeOrderAction, {});
  const initialAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
  const [area, setArea] = useState<DeliveryArea>(initialAddress?.area ?? "dhaka");
  // `at` remembers which submit result was current when the customer chose, so values echoed
  // back from an earlier failed submit never overwrite an address picked afterwards.
  const [pick, setPick] = useState({ id: initialAddress?.id ?? "new", at: state });
  const chosen = addresses.find((address) => address.id === pick.id);

  const orderId = state.orderId;
  useEffect(() => {
    if (!orderId) return;
    clearCart();
    router.replace(`/order/${orderId}`);
  }, [orderId, router]);

  // A failed order usually means stock or prices changed; show the fresh numbers.
  useEffect(() => {
    if (state.message && !state.fieldErrors) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (orderId) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-slate-500" role="status">
        <Loader2 className="size-5 animate-spin" /> Order placed. Taking you to your confirmation…
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-slate-400" role="status" aria-label="Loading checkout">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }

  if (isEmpty || lines.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <p className="font-medium text-slate-700">Your cart is empty</p>
        <ButtonLink href="/search" className="mt-5">
          Browse products
        </ButtonLink>
      </div>
    );
  }

  const fee = DELIVERY_AREAS[area].fee;
  const errors = state.fieldErrors;
  const fromAddress: CheckoutDefaults = chosen
    ? { customerName: chosen.recipient, phone: chosen.phone, address: chosen.address, city: chosen.city }
    : {};
  const echoed = pick.at === state ? undefined : state.values;
  const value = (key: keyof CheckoutDefaults) => echoed?.[key] ?? fromAddress[key] ?? defaults?.[key] ?? "";
  const choose = (id: string, nextArea?: DeliveryArea) => {
    setPick({ id, at: state });
    if (nextArea) setArea(nextArea);
  };

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_24rem]">
      <input type="hidden" name="items" value={JSON.stringify(cart)} />

      <div className="space-y-6">
        {state.message && <Alert>{state.message}</Alert>}

        <section key={pick.id} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900">Delivery details</h2>
            {addresses.length > 0 && (
              <Link href="/account/addresses" className="text-sm font-medium text-brand-600 hover:underline">
                Manage addresses
              </Link>
            )}
          </div>
          {addresses.length > 0 && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-700">Deliver to</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition",
                      pick.id === address.id
                        ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                        : "border-slate-200 hover:border-slate-300",
                    )}
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      value={address.id}
                      checked={pick.id === address.id}
                      onChange={() => choose(address.id, address.area)}
                      className="mt-0.5 text-brand-600 focus:ring-brand-500"
                    />
                    <span className="min-w-0 text-slate-600">
                      <span className="block font-medium text-slate-900">{address.label}</span>
                      <span className="block truncate">{address.recipient}</span>
                      <span className="block line-clamp-2">
                        {address.address}, {address.city}
                      </span>
                    </span>
                  </label>
                ))}
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition",
                    pick.id === "new"
                      ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                      : "border-slate-200 hover:border-slate-300",
                  )}
                >
                  <input
                    type="radio"
                    name="savedAddress"
                    value="new"
                    checked={pick.id === "new"}
                    onChange={() => choose("new")}
                    className="text-brand-600 focus:ring-brand-500"
                  />
                  <span className="font-medium text-slate-900">Use a different address</span>
                </label>
              </div>
            </fieldset>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="customerName" errors={errors?.customerName}>
              <Input id="customerName" name="customerName" autoComplete="name" defaultValue={value("customerName")} required />
            </Field>
            <Field label="Mobile number" htmlFor="phone" errors={errors?.phone} hint="We will call to confirm your order.">
              <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" defaultValue={value("phone")} required />
            </Field>
          </div>
          <Field label="Email (optional)" htmlFor="email" errors={errors?.email}>
            <Input id="email" name="email" type="email" autoComplete="email" defaultValue={value("email")} />
          </Field>
          <Field label="Full address" htmlFor="address" errors={errors?.address}>
            <Textarea
              id="address"
              name="address"
              rows={3}
              autoComplete="street-address"
              placeholder="House, road, area"
              defaultValue={value("address")}
              required
            />
          </Field>
          <Field label="City / District" htmlFor="city" errors={errors?.city}>
            <Input id="city" name="city" autoComplete="address-level2" defaultValue={value("city")} required />
          </Field>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">Delivery area</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(Object.entries(DELIVERY_AREAS) as Array<[DeliveryArea, (typeof DELIVERY_AREAS)[DeliveryArea]]>).map(
                ([key, option]) => (
                  <label
                    key={key}
                    className={cn(
                      "flex cursor-pointer items-center justify-between rounded-xl border p-4 text-sm transition",
                      area === key ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600" : "border-slate-200 hover:border-slate-300",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="area"
                        value={key}
                        checked={area === key}
                        onChange={() => setArea(key)}
                        className="text-brand-600 focus:ring-brand-500"
                      />
                      {option.label}
                    </span>
                    <span className="font-medium text-slate-700">{formatPrice(option.fee)}</span>
                  </label>
                ),
              )}
            </div>
            {errors?.area && <p className="mt-1 text-xs font-medium text-red-600">{errors.area[0]}</p>}
          </fieldset>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Payment</h2>
          <div className="mt-3 flex items-start gap-3 rounded-xl border border-brand-600 bg-brand-50 p-4 ring-1 ring-brand-600">
            <Banknote className="mt-0.5 size-5 text-brand-600" />
            <div className="text-sm">
              <p className="font-medium text-slate-900">Cash on delivery</p>
              <p className="text-slate-600">Pay in cash when your order arrives. Online payment is coming soon.</p>
            </div>
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-28">
        <h2 className="font-semibold text-slate-900">Order summary</h2>
        <ul className="space-y-3">
          {lines.map((line) => (
            <li key={line.productId} className="flex items-center gap-3 text-sm">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                {line.image && <Image src={line.image} alt="" fill unoptimized sizes="48px" className="object-contain p-1" />}
              </span>
              <span className="line-clamp-2 flex-1 text-slate-700">
                {line.name} <span className="text-slate-400">× {line.quantity}</span>
              </span>
              <span className="font-medium text-slate-900">{formatPrice(line.unitPrice * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Delivery</dt>
            <dd>{formatPrice(fee)}</dd>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-semibold text-slate-900">
            <dt>Total</dt>
            <dd>{formatPrice(subtotal + fee)}</dd>
          </div>
        </dl>
        <SubmitButton pendingText="Placing order…" className="w-full">
          Place order
        </SubmitButton>
        <p className="text-center text-xs text-slate-400">Final prices are confirmed when the order is placed.</p>
      </aside>
    </form>
  );
}
