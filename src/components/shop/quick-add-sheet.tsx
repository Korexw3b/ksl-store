"use client";
import Link from "next/link";
import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { SmartImage } from "@/components/ui/smart-image";
import { Price } from "@/components/ui/price";
import { Button } from "@/components/ui/button";
import { VariantPicker } from "./variant-picker";
import { useAddToCart, useQuickAdd } from "./use-add-to-cart";

export function QuickAddSheet() {
  const product = useQuickAdd((s) => s.product);
  const close = useQuickAdd((s) => s.close);
  const addToCart = useAddToCart();
  const [variant, setVariant] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [lastId, setLastId] = useState<string | null>(null);

  // reset selection whenever a new product is opened
  if ((product?.id ?? null) !== lastId) {
    setLastId(product?.id ?? null);
    setVariant(null);
    setError(false);
  }

  return (
    <Sheet
      open={!!product}
      onClose={close}
      title={product ? `Select ${product.variantLabel?.replace(/\s*\(.*\)/, "").toLowerCase() ?? "option"}` : ""}
      footer={
        product && (
          <Button
            className="w-full"
            onClick={() => {
              if (!variant) return setError(true);
              if (addToCart(product, variant)) close();
            }}
          >
            Add to bag
          </Button>
        )
      }
    >
      {product && (
        <div className="space-y-5">
          <div className="flex gap-3">
            <SmartImage src={product.images[0]} alt={product.name} className="size-20 shrink-0 rounded-xl" />
            <div className="min-w-0">
              <p className="font-semibold leading-snug">{product.name}</p>
              <Price price={product.price} compareAt={product.compareAtPrice} className="mt-1" />
              <Link href={`/product/${product.slug}`} onClick={close} className="mt-1 block text-[12px] font-semibold text-cobalt underline-offset-4 hover:underline">
                View full details
              </Link>
            </div>
          </div>
          <VariantPicker
            product={product}
            value={variant}
            error={error}
            onChange={(v) => {
              setVariant(v);
              setError(false);
            }}
          />
        </div>
      )}
    </Sheet>
  );
}
