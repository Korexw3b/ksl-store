"use client";
import { useMemo } from "react";
import { useCatalog } from "@/components/providers";
import { availableStock, hasVariants } from "@/lib/product-utils";
import type { Product } from "@/lib/types";
import { useShop, type CartItem } from "@/store/shop";

export type LineIssue = "unavailable" | "variant-unavailable" | "out-of-stock" | "exceeds-stock" | null;

export interface CartLine {
  item: CartItem;
  product: Product | null;
  /** live price from the catalogue (falls back to the price when added) */
  price: number;
  max: number;
  issue: LineIssue;
}

/** Reconciles the persisted cart with the live catalogue (prices, stock, availability). */
export function useCartLines() {
  const cart = useShop((s) => s.cart);
  const { products } = useCatalog();

  return useMemo(() => {
    const lines: CartLine[] = cart.map((item) => {
      const product = products.find((p) => p.id === item.productId) ?? null;
      if (!product) return { item, product, price: item.price, max: 0, issue: "unavailable" };
      if (hasVariants(product) && !product.variants.some((v) => v.name === item.variant))
        return { item, product, price: product.price, max: 0, issue: "variant-unavailable" };
      if (!hasVariants(product) && item.variant)
        return { item, product, price: product.price, max: 0, issue: "variant-unavailable" };
      const stock = availableStock(product, item.variant);
      const max = Math.min(99, Number.isFinite(stock) ? stock : 99);
      const issue: LineIssue = stock <= 0 ? "out-of-stock" : item.quantity > max ? "exceeds-stock" : null;
      return { item, product, price: product.price, max, issue };
    });
    const valid = lines.filter((l) => !l.issue);
    const subtotal = valid.reduce((s, l) => s + l.price * l.item.quantity, 0);
    const count = valid.reduce((s, l) => s + l.item.quantity, 0);
    return { lines, valid, subtotal, count, hasIssues: lines.some((l) => l.issue) };
  }, [cart, products]);
}

export const ISSUE_TEXT: Record<Exclude<LineIssue, null>, string> = {
  unavailable: "No longer available",
  "variant-unavailable": "This option is no longer available",
  "out-of-stock": "Out of stock",
  "exceeds-stock": "Not enough stock for this quantity",
};
