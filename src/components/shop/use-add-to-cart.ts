"use client";
import { create } from "zustand";
import { availableStock, hasVariants } from "@/lib/product-utils";
import type { Product } from "@/lib/types";
import { useShop, useToasts } from "@/store/shop";

/** Product currently shown in the quick-add size/variant picker. */
export const useQuickAdd = create<{ product: Product | null; open: (p: Product) => void; close: () => void }>((set) => ({
  product: null,
  open: (product) => set({ product }),
  close: () => set({ product: null }),
}));

export function useAddToCart() {
  const add = useShop((s) => s.addToCart);
  const cart = useShop((s) => s.cart);
  const push = useToasts((s) => s.push);
  const openQuick = useQuickAdd((s) => s.open);

  /** Returns true when something was added. Opens the variant picker if a choice is required. */
  return (product: Product, variant: string | null = null, quantity = 1): boolean => {
    if (hasVariants(product) && !variant) {
      openQuick(product);
      return false;
    }
    const max = availableStock(product, variant);
    if (max <= 0) {
      push({ title: "Out of stock", description: variant ? `${product.name} — ${variant}` : product.name });
      return false;
    }
    const added = add(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] ?? null,
        price: product.price,
        variant,
        variantLabel: product.variantLabel,
      },
      quantity,
      max,
    );
    if (added <= 0) {
      const inCart = cart.find((c) => c.productId === product.id && c.variant === variant)?.quantity ?? 0;
      push({
        title: "Maximum quantity reached",
        description: Number.isFinite(max) ? `Only ${max} available — you have ${inCart} in your bag.` : undefined,
      });
      return false;
    }
    push({
      title: "Added to bag",
      description: `${product.name}${variant ? ` · ${variant}` : ""}${added > 1 ? ` × ${added}` : ""}`,
      image: product.images[0],
      action: { label: "View bag", href: "/cart" },
    });
    return true;
  };
}
