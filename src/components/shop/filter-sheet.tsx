"use client";
import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/format";
import type { Product } from "@/lib/types";

export interface Filters {
  category: string;
  sort: string;
  min: number | null;
  max: number | null;
  inStock: boolean;
  variants: string[];
}

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const chip = (on: boolean) =>
  `rounded-full border px-4 py-2.5 text-[13px] font-semibold transition active:scale-95 ${on ? "border-cobalt bg-cobalt text-white" : "border-line hover:border-ink"}`;

export function FilterSheet({
  open,
  onClose,
  filters,
  products,
  onApply,
  resultCount,
}: {
  open: boolean;
  onClose: () => void;
  filters: Filters;
  products: Product[];
  onApply: (f: Filters) => void;
  resultCount: (f: Filters) => number;
}) {
  const [draft, setDraft] = useState(filters);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(filters); // start each session from the current URL state
  }

  // price brackets derived from the real price spread
  const brackets = useMemo(() => {
    if (!products.length) return [];
    const prices = products.map((p) => p.price).sort((a, b) => a - b);
    const lo = prices[0], hi = prices[prices.length - 1];
    if (lo === hi) return [];
    const step = (hi - lo) / 3;
    const round = (n: number) => Math.round(n / 5000) * 5000;
    const a = round(lo + step), b = round(lo + 2 * step);
    return [
      { label: `Under ${formatNaira(a)}`, min: null, max: a },
      { label: `${formatNaira(a)} – ${formatNaira(b)}`, min: a, max: b },
      { label: `Over ${formatNaira(b)}`, min: b, max: null },
    ];
  }, [products]);

  // variant options grouped by label (e.g. sizes, colours) from products in scope
  const variantGroups = useMemo(() => {
    const groups = new Map<string, Set<string>>();
    for (const p of products) {
      if (!p.variantLabel) continue;
      const set = groups.get(p.variantLabel) ?? new Set<string>();
      p.variants.forEach((v) => set.add(v.name));
      groups.set(p.variantLabel, set);
    }
    return [...groups.entries()].map(([label, set]) => ({
      label,
      options: [...set].sort((a, b) => (isNaN(+a) || isNaN(+b) ? a.localeCompare(b) : +a - +b)),
    }));
  }, [products]);

  const count = resultCount(draft);
  const set = (patch: Partial<Filters>) => setDraft((d) => ({ ...d, ...patch }));

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filter & sort"
      footer={
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => setDraft({ ...draft, sort: "featured", min: null, max: null, inStock: false, variants: [] })}
          >
            Reset
          </Button>
          <Button className="flex-1" onClick={() => onApply(draft)} disabled={count === 0}>
            {count === 0 ? "No matches" : `Show ${count} ${count === 1 ? "product" : "products"}`}
          </Button>
        </div>
      }
    >
      <div className="space-y-7 pb-2">
        <section>
          <h3 className="label mb-3 font-semibold">Sort by</h3>
          <div className="flex flex-wrap gap-2">
            {SORT_OPTIONS.map((s) => (
              <button key={s.value} className={chip(draft.sort === s.value)} aria-pressed={draft.sort === s.value} onClick={() => set({ sort: s.value })}>
                {s.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="label mb-3 font-semibold">Price (₦)</h3>
          {brackets.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {brackets.map((b) => {
                const on = draft.min === b.min && draft.max === b.max;
                return (
                  <button key={b.label} className={chip(on)} aria-pressed={on} onClick={() => set(on ? { min: null, max: null } : { min: b.min, max: b.max })}>
                    {b.label}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex items-center gap-2">
            {(["min", "max"] as const).map((k) => (
              <label key={k} className="flex-1">
                <span className="sr-only">{k === "min" ? "Minimum price" : "Maximum price"}</span>
                <input
                  inputMode="numeric"
                  placeholder={k === "min" ? "Min" : "Max"}
                  value={draft[k] ?? ""}
                  onChange={(e) => {
                    const n = e.target.value.replace(/\D/g, "");
                    set({ [k]: n ? Number(n) : null } as Partial<Filters>);
                  }}
                  className="h-12 w-full rounded-xl border border-line px-3.5 text-[14px] outline-none focus:border-cobalt"
                />
              </label>
            ))}
          </div>
          {draft.min != null && draft.max != null && draft.min > draft.max && (
            <p className="mt-2 text-[12px] text-cobalt" role="alert">Minimum is higher than maximum.</p>
          )}
        </section>

        <section>
          <h3 className="label mb-3 font-semibold">Availability</h3>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line px-4 py-3.5">
            <span className="text-[14px] font-semibold">In stock only</span>
            <input type="checkbox" checked={draft.inStock} onChange={(e) => set({ inStock: e.target.checked })} className="peer sr-only" />
            <span className="relative h-6 w-11 rounded-full bg-line transition peer-checked:bg-cobalt peer-focus-visible:ring-2 peer-focus-visible:ring-cobalt after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
          </label>
        </section>

        {variantGroups.map((g) => (
          <section key={g.label}>
            <h3 className="label mb-3 font-semibold">{g.label}</h3>
            <div className="flex flex-wrap gap-2">
              {g.options.map((o) => {
                const on = draft.variants.includes(o);
                return (
                  <button
                    key={o}
                    className={chip(on)}
                    aria-pressed={on}
                    onClick={() => set({ variants: on ? draft.variants.filter((x) => x !== o) : [...draft.variants, o] })}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Sheet>
  );
}
