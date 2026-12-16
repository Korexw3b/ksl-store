"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useCatalog } from "@/components/providers";
import { ProductCard } from "./product-card";
import { FilterSheet, type Filters } from "./filter-sheet";
import { PreviewNotice } from "@/components/layout/announcement";
import { categoryOf, isInStock, searchProducts } from "@/lib/product-utils";
import type { Product } from "@/lib/types";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const;

function sortProducts(list: Product[], sort: string) {
  const out = [...list];
  switch (sort) {
    case "newest":
      return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "price-asc":
      return out.sort((a, b) => a.price - b.price);
    case "price-desc":
      return out.sort((a, b) => b.price - a.price);
    default:
      return out.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.sortOrder - b.sortOrder);
  }
}

export function ShopView() {
  const { products, categories } = useCatalog();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);

  const filters: Filters = {
    category: params.get("category") ?? "all",
    sort: params.get("sort") ?? "featured",
    min: params.get("min") ? Number(params.get("min")) : null,
    max: params.get("max") ? Number(params.get("max")) : null,
    inStock: params.get("stock") === "1",
    variants: params.get("v")?.split(",").filter(Boolean) ?? [],
  };
  const q = params.get("q") ?? "";
  const [query, setQuery] = useState(q);
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) {
    // URL changed externally (e.g. from the search overlay)
    setLastQ(q);
    setQuery(q);
  }

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v == null || v === "" || (k === "category" && v === "all") || (k === "sort" && v === "featured")) next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  // debounce search typing into the URL
  useEffect(() => {
    if (query === q) return;
    const t = setTimeout(() => update({ q: query.trim() || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const activeCategory = categories.find((c) => c.slug === filters.category) ?? null;

  const scoped = useMemo(
    () => (activeCategory ? products.filter((p) => p.categoryId === activeCategory.id) : products),
    [products, activeCategory],
  );

  const results = useMemo(() => {
    let list = q.trim() ? searchProducts(scoped, categories, q) : scoped;
    if (filters.min != null) list = list.filter((p) => p.price >= filters.min!);
    if (filters.max != null) list = list.filter((p) => p.price <= filters.max!);
    if (filters.inStock) list = list.filter(isInStock);
    if (filters.variants.length)
      list = list.filter((p) =>
        p.variants.some((v) => filters.variants.includes(v.name) && !(p.trackStock && v.stock != null && v.stock <= 0)),
      );
    return q.trim() && filters.sort === "featured" ? list : sortProducts(list, filters.sort);
  }, [scoped, categories, q, filters.min, filters.max, filters.inStock, filters.variants, filters.sort]);

  const activeCount =
    (filters.min != null || filters.max != null ? 1 : 0) + (filters.inStock ? 1 : 0) + (filters.variants.length ? 1 : 0) + (filters.sort !== "featured" ? 1 : 0);

  const tabs = [{ slug: "all", name: "All" }, ...categories];

  return (
    <div className="pb-nav pt-[var(--header-h)]">
      <div className="mx-auto max-w-xl px-4 pt-6">
        <p className="label text-steel">
          <span className="text-cobalt">KSL</span> / Shop{activeCategory ? ` / ${activeCategory.name}` : ""}
        </p>
        <AnimatePresence mode="wait">
          <motion.h1
            key={activeCategory?.slug ?? "all"}
            className="font-display mt-2"
            // shrink long category names so they always fit one line on small screens
            style={{ fontSize: `min(17vw, ${Math.floor(150 / Math.max(6, (activeCategory?.name ?? "Shop all").length))}vw, 5.4rem)` }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeCategory ? activeCategory.name : <>Shop <span className="text-cobalt">all</span></>}
          </motion.h1>
        </AnimatePresence>
        {activeCategory?.description && <p className="mt-2 text-[14px] text-steel">{activeCategory.description}</p>}
        <PreviewNotice className="mt-4" />
      </div>

      {/* Sticky toolbar */}
      <div className="sticky top-[var(--header-h)] z-30 mt-5 border-b border-line bg-white/90 backdrop-blur-xl">
        <div className="mx-auto max-w-xl px-4 pt-3">
          <div className="flex gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Search the shop</span>
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-steel" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                enterKeyHint="search"
                className="h-11 w-full rounded-full bg-mist pl-10 pr-9 text-[14px] outline-none ring-cobalt focus:ring-2"
              />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full" aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </label>
            <button
              onClick={() => setSheetOpen(true)}
              className={`relative inline-flex h-11 items-center gap-2 rounded-full px-4 text-[12px] font-bold uppercase tracking-wider transition active:scale-95 ${activeCount ? "bg-cobalt text-white" : "bg-ink text-white"}`}
              aria-label={`Filter and sort${activeCount ? `, ${activeCount} active` : ""}`}
            >
              <SlidersHorizontal size={16} />
              Filter
              {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-white text-[10px] text-cobalt">{activeCount}</span>}
            </button>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-3" role="tablist" aria-label="Categories">
            {tabs.map((c) => {
              const active = filters.category === c.slug;
              return (
                <button
                  key={c.slug}
                  role="tab"
                  aria-selected={active}
                  onClick={() => update({ category: c.slug, v: null })}
                  className={`relative shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold transition ${active ? "text-white" : "text-ink hover:bg-mist"}`}
                >
                  {active && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                  <span className="relative">{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-xl px-4 pt-4">
        <div className="mb-4 flex items-center justify-between text-[12px]">
          <p className="text-steel" aria-live="polite">
            <span className="font-bold text-ink">{results.length}</span> {results.length === 1 ? "product" : "products"}
            {q && <> for “{q}”</>}
          </p>
          <label className="flex items-center gap-1.5 font-semibold">
            <span className="text-steel">Sort</span>
            <select value={filters.sort} onChange={(e) => update({ sort: e.target.value })} className="rounded-full bg-mist px-3 py-1.5 font-semibold outline-none focus:ring-2 focus:ring-cobalt">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
        </div>

        {results.length === 0 ? (
          <div className="rounded-3xl bg-mist px-6 py-16 text-center">
            <p className="font-display text-4xl">Nothing here<span className="text-cobalt">.</span></p>
            <p className="mx-auto mt-3 max-w-[28ch] text-[14px] text-steel">
              {products.length === 0 ? "New products are on the way. Check back soon." : "No products match these filters. Try widening your search."}
            </p>
            {products.length > 0 && (
              <button onClick={() => { setQuery(""); router.replace(pathname, { scroll: false }); }} className="mt-6 rounded-full bg-ink px-5 py-3 text-[12px] font-bold uppercase tracking-wider text-white">
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-6">
            {results.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} priority={i < 4} categoryName={activeCategory ? undefined : categoryOf(p, categories)?.name} />
            ))}
          </div>
        )}
      </div>

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        products={scoped}
        resultCount={(f) => {
          let list = q.trim() ? searchProducts(scoped, categories, q) : scoped;
          if (f.min != null) list = list.filter((p) => p.price >= f.min!);
          if (f.max != null) list = list.filter((p) => p.price <= f.max!);
          if (f.inStock) list = list.filter(isInStock);
          if (f.variants.length) list = list.filter((p) => p.variants.some((v) => f.variants.includes(v.name)));
          return list.length;
        }}
        onApply={(f) => {
          update({
            sort: f.sort,
            min: f.min != null ? String(f.min) : null,
            max: f.max != null ? String(f.max) : null,
            stock: f.inStock ? "1" : null,
            v: f.variants.length ? f.variants.join(",") : null,
          });
          setSheetOpen(false);
        }}
      />
    </div>
  );
}
