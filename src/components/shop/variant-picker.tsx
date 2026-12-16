"use client";
import type { Product } from "@/lib/types";

export function VariantPicker({
  product,
  value,
  onChange,
  error,
}: {
  product: Product;
  value: string | null;
  onChange: (v: string) => void;
  error?: boolean;
}) {
  const label = product.variantLabel ?? "Option";
  const isSize = product.variants.every((v) => v.name.length <= 4);
  return (
    <fieldset>
      <legend className="mb-2.5 flex w-full items-center justify-between">
        <span className="label font-semibold">
          {label}
          {value && <span className="ml-2 text-cobalt">· {value}</span>}
        </span>
        {error && <span className="text-[12px] font-medium text-cobalt" role="alert">Please select a {label.toLowerCase().replace(/\s*\(.*\)/, "")}</span>}
      </legend>
      <div className={`flex flex-wrap gap-2 ${error ? "animate-[pulse_0.6s_ease-in-out_1]" : ""}`}>
        {product.variants.map((v) => {
          const soldOut = product.trackStock && v.stock != null && v.stock <= 0;
          const selected = value === v.name;
          return (
            <button
              key={v.name}
              type="button"
              disabled={soldOut}
              aria-pressed={selected}
              onClick={() => onChange(v.name)}
              className={`relative h-11 rounded-xl border text-[13px] font-semibold transition active:scale-95 ${
                isSize ? "min-w-[52px] px-3" : "px-4"
              } ${
                selected
                  ? "border-cobalt bg-cobalt text-white"
                  : soldOut
                    ? "border-line text-steel/60 line-through"
                    : "border-line bg-white hover:border-ink"
              }`}
            >
              <span className="relative">{v.name}</span>
              {soldOut && <span className="sr-only"> (sold out)</span>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
