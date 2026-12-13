"use client";

import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/lib/cart-store";
import { MAX_LINE_QUANTITY } from "@/server/validation/order-rules";

export function AddToCart({ productId, stock }: { productId: string; stock: number }) {
  const router = useRouter();
  const max = Math.min(stock, MAX_LINE_QUANTITY);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (stock === 0) {
    return <Button disabled className="w-full sm:w-auto">Out of stock</Button>;
  }

  const add = () => {
    addToCart(productId, quantity, stock);
    setAdded(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-lg border border-slate-300 bg-white">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => q - 1)}
            className="flex size-10 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-10 text-center text-sm font-medium" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= max}
            onClick={() => setQuantity((q) => q + 1)}
            className="flex size-10 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <Button variant="secondary" onClick={add} className="h-10 flex-1 sm:flex-none">
          <ShoppingCart className="size-4" /> Add to cart
        </Button>
        <Button
          onClick={() => {
            add();
            router.push("/checkout");
          }}
          className="h-10 flex-1 sm:flex-none"
        >
          Buy now
        </Button>
      </div>
      {added && (
        <p className="flex items-center gap-1.5 text-sm text-emerald-600" role="status">
          <Check className="size-4" /> Added to your cart.{" "}
          <Link href="/cart" className="font-medium underline">
            View cart
          </Link>
        </p>
      )}
    </div>
  );
}
