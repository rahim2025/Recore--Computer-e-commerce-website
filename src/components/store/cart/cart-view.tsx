"use client";

import { ImageOff, Loader2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { removeFromCart, setQuantity } from "@/lib/cart-store";
import { formatPrice } from "@/server/utils/money";
import { MAX_LINE_QUANTITY } from "@/server/validation/order-rules";
import { useCartLines } from "./use-cart-lines";

export function CartView() {
  const { lines, subtotal, loading, failed, isEmpty } = useCartLines();

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-slate-400" role="status" aria-label="Loading cart">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }

  if (failed) {
    return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">We could not load your cart. Please refresh the page.</p>;
  }

  if (isEmpty || lines.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <ShoppingBag className="size-10 text-slate-300" />
        <p className="mt-3 font-medium text-slate-700">Your cart is empty</p>
        <p className="mt-1 text-sm text-slate-500">Find something you like and add it to your cart.</p>
        <ButtonLink href="/search" className="mt-5">
          Browse products
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
        {lines.map((line) => {
          const max = Math.min(line.stock, MAX_LINE_QUANTITY);
          return (
            <li key={line.productId} className="flex gap-4 p-4">
              <Link
                href={`/product/${line.slug}`}
                className="relative size-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
              >
                {line.image ? (
                  <Image src={line.image} alt="" fill unoptimized sizes="96px" className="object-contain p-2" />
                ) : (
                  <span className="flex h-full items-center justify-center text-slate-300">
                    <ImageOff className="size-6" />
                  </span>
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/product/${line.slug}`} className="line-clamp-2 font-medium text-slate-900 hover:text-brand-600">
                  {line.name}
                </Link>
                <p className="mt-1 text-sm text-slate-500">{formatPrice(line.unitPrice)} each</p>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${line.name}`}
                      disabled={line.quantity <= 1}
                      onClick={() => setQuantity(line.productId, line.quantity - 1)}
                      className="flex size-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{line.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${line.name}`}
                      disabled={line.quantity >= max}
                      onClick={() => setQuantity(line.productId, line.quantity + 1)}
                      className="flex size-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <p className="font-semibold text-slate-900">{formatPrice(line.unitPrice * line.quantity)}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove ${line.name}`}
                onClick={() => removeFromCart(line.productId)}
                className="self-start rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Subtotal</dt>
            <dd className="font-medium text-slate-900">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Delivery</dt>
            <dd className="text-slate-500">Calculated at checkout</dd>
          </div>
        </dl>
        <ButtonLink href="/checkout" className="mt-5 w-full">
          Proceed to checkout
        </ButtonLink>
        <Button variant="ghost" className="mt-2 w-full" onClick={() => lines.forEach((l) => removeFromCart(l.productId))}>
          Clear cart
        </Button>
      </aside>
    </div>
  );
}
