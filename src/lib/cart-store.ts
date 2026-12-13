"use client";

import { useSyncExternalStore } from "react";
import { MAX_CART_LINES, MAX_LINE_QUANTITY } from "@/server/validation/order-rules";

/**
 * The cart lives in localStorage (productId + quantity only). Prices and stock are always
 * looked up on the server, so nothing stored here is trusted.
 */
export type CartItem = { productId: string; quantity: number };

const STORAGE_KEY = "shop_cart";
const EMPTY: CartItem[] = [];

let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function parse(raw: string | null): CartItem[] {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return EMPTY;
    return data
      .filter(
        (entry): entry is CartItem =>
          typeof entry?.productId === "string" && Number.isInteger(entry?.quantity) && entry.quantity > 0,
      )
      .slice(0, MAX_CART_LINES)
      .map((entry) => ({ productId: entry.productId, quantity: Math.min(entry.quantity, MAX_LINE_QUANTITY) }));
  } catch {
    return EMPTY;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    items = parse(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    items = EMPTY;
  }
}

function commit(next: CartItem[]) {
  items = next.length === 0 ? EMPTY : next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage blocked: the cart still works for this page session.
  }
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  loaded = false;
  load();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return items;
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export function cartCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

/** Adds to the cart, never exceeding `maxQuantity` (usually the stock) or the per-line limit. */
export function addToCart(productId: string, quantity: number, maxQuantity: number = MAX_LINE_QUANTITY) {
  load();
  const limit = Math.min(maxQuantity, MAX_LINE_QUANTITY);
  const existing = items.find((item) => item.productId === productId);
  if (existing) {
    commit(
      items.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.min(item.quantity + quantity, limit) } : item,
      ),
    );
  } else if (items.length < MAX_CART_LINES) {
    commit([...items, { productId, quantity: Math.min(quantity, limit) }]);
  }
}

export function setQuantity(productId: string, quantity: number) {
  load();
  const clamped = Math.min(Math.max(quantity, 1), MAX_LINE_QUANTITY);
  commit(items.map((item) => (item.productId === productId ? { ...item, quantity: clamped } : item)));
}

export function removeFromCart(productId: string) {
  load();
  commit(items.filter((item) => item.productId !== productId));
}

export function clearCart() {
  load();
  commit(EMPTY);
}
