"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { cartCount, useCart } from "@/lib/cart-store";

export function CartLink() {
  const count = cartCount(useCart());
  return (
    <Link
      href="/cart"
      aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}
      className="relative flex size-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
    >
      <ShoppingCart className="size-5" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-semibold leading-5 text-white ring-2 ring-white">
          {count}
        </span>
      )}
    </Link>
  );
}
