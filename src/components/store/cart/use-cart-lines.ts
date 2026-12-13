"use client";

import { useEffect, useState } from "react";
import { resolveCartAction } from "@/app/(store)/cart/actions";
import { removeFromCart, setQuantity, useCart } from "@/lib/cart-store";
import type { CartLine } from "@/server/services/cart";

export type PricedLine = CartLine & { quantity: number };

type Loaded = { key: string; version: number; lines: CartLine[]; failed: boolean };

/**
 * The browser cart joined with live prices and stock from the server. Items that are no
 * longer available are dropped from the cart, and quantities are capped to stock.
 */
export function useCartLines() {
  const cart = useCart();
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const key = cart
    .map((item) => item.productId)
    .sort()
    .join(",");

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    resolveCartAction(key.split(",").map((productId) => ({ productId, quantity: 1 })))
      .then(({ lines }) => !cancelled && setLoaded({ key, version, lines, failed: false }))
      .catch(() => !cancelled && setLoaded({ key, version, lines: [], failed: true }));
    return () => {
      cancelled = true;
    };
  }, [key, version]);

  const ready = key === "" || (loaded?.key === key && loaded.version === version);
  const lines = key === "" || !loaded || loaded.key !== key ? [] : loaded.lines;

  // Reconcile the stored cart with what the server says is available.
  useEffect(() => {
    if (!ready || key === "" || !loaded || loaded.failed) return;
    const byId = new Map(loaded.lines.map((line) => [line.productId, line]));
    for (const item of cart) {
      const line = byId.get(item.productId);
      if (!line) removeFromCart(item.productId);
      else if (item.quantity > line.stock) setQuantity(item.productId, line.stock);
    }
  }, [ready, key, loaded, cart]);

  const priced: PricedLine[] = cart.flatMap((item) => {
    const line = lines.find((entry) => entry.productId === item.productId);
    return line ? [{ ...line, quantity: Math.min(item.quantity, line.stock) }] : [];
  });
  const subtotal = priced.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);

  return {
    lines: priced,
    subtotal,
    loading: !ready,
    failed: ready && loaded?.failed === true && key !== "",
    isEmpty: ready && cart.length === 0,
    refresh: () => setVersion((current) => current + 1),
  };
}
