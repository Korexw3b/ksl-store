"use client";
import { Minus, Plus } from "lucide-react";

export function QuantityStepper({
  value,
  onChange,
  max,
  min = 1,
  size = "md",
  label = "Quantity",
}: {
  value: number;
  onChange: (n: number) => void;
  max: number;
  min?: number;
  size?: "sm" | "md";
  label?: string;
}) {
  const s = size === "sm" ? "size-8" : "size-11";
  return (
    <div className={`inline-flex items-center rounded-full bg-mist ${size === "sm" ? "p-0.5" : "p-1"}`} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={`${s} grid place-items-center rounded-full bg-white shadow-sm transition active:scale-90 disabled:opacity-35`}
        aria-label="Decrease quantity"
      >
        <Minus size={size === "sm" ? 13 : 16} />
      </button>
      <span className={`text-center font-bold tabular-nums ${size === "sm" ? "w-7 text-[13px]" : "w-10 text-[15px]"}`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={`${s} grid place-items-center rounded-full bg-white shadow-sm transition active:scale-90 disabled:opacity-35`}
        aria-label="Increase quantity"
      >
        <Plus size={size === "sm" ? 13 : 16} />
      </button>
    </div>
  );
}
