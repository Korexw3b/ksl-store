"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useCatalog } from "@/components/providers";
import { SmartImage } from "@/components/ui/smart-image";
import { Price } from "@/components/ui/price";
import { categoryOf, searchProducts } from "@/lib/product-utils";
import { useSearchUI } from "./search-store";

export function SearchOverlay() {
  const open = useSearchUI((s) => s.open);
  const setOpen = useSearchUI((s) => s.setOpen);
  const { products, categories } = useCatalog();
  const router = useRouter();
  const [q, setQ] = useState("");
  const query = useDeferredValue(q);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchProducts(products, categories, query), [products, categories, query]);
  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    const t = query.toLowerCase().trim();
    return categories.filter((c) => c.name.toLowerCase().includes(t)).slice(0, 3);
  }, [categories, query]);

  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => input.current?.focus(), 60);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [open, setOpen]);

  const close = () => setOpen(false);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
          className="fixed inset-0 z-[80] flex flex-col bg-white"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <form
            role="search"
            className="mx-auto flex w-full max-w-xl items-center gap-2 border-b border-line px-2 py-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!q.trim()) return;
              close();
              router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
            }}
          >
            <button type="button" onClick={close} className="grid size-10 place-items-center rounded-full active:bg-mist" aria-label="Close search">
              <ArrowLeft size={20} />
            </button>
            <div className="relative flex-1">
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-steel" />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                type="search"
                enterKeyHint="search"
                placeholder="Search sneakers, watches, caps…"
                aria-label="Search products"
                className="h-12 w-full rounded-full bg-mist pl-10 pr-10 text-[15px] outline-none ring-cobalt placeholder:text-steel focus:ring-2"
              />
              {q && (
                <button type="button" onClick={() => { setQ(""); input.current?.focus(); }} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white" aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>
          </form>

          <div className="mx-auto w-full max-w-xl flex-1 overflow-y-auto overscroll-contain px-4 pb-10 pt-4">
            {!query.trim() ? (
              <div>
                <p className="label mb-3 text-steel">Browse categories</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link key={c.id} href={`/shop?category=${c.slug}`} onClick={close} className="rounded-full border border-line px-4 py-2.5 text-[13px] font-semibold transition hover:border-cobalt hover:text-cobalt">
                      {c.name}
                    </Link>
                  ))}
                </div>
                <p className="font-display mt-12 text-[13vw] leading-[0.85] text-line sm:text-6xl">
                  Find your<br />next <span className="text-cobalt/20">piece.</span>
                </p>
              </div>
            ) : (
              <div aria-live="polite">
                {suggestions.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {suggestions.map((c) => (
                      <Link key={c.id} href={`/shop?category=${c.slug}`} onClick={close} className="inline-flex items-center gap-1 rounded-full bg-cobalt/10 px-3.5 py-2 text-[13px] font-semibold text-cobalt">
                        {c.name} <ArrowUpRight size={14} />
                      </Link>
                    ))}
                  </div>
                )}
                <p className="label mb-2 text-steel">
                  {results.length} {results.length === 1 ? "result" : "results"} for “{query.trim()}”
                </p>
                {results.length === 0 ? (
                  <div className="py-14 text-center">
                    <p className="font-display text-3xl">No matches</p>
                    <p className="mt-2 text-sm text-steel">Try a different word, or browse a category above.</p>
                    <button onClick={() => setQ("")} className="mt-5 text-sm font-semibold text-cobalt">Clear search</button>
                  </div>
                ) : (
                  <ul className="divide-y divide-line">
                    {results.slice(0, 12).map((p, i) => (
                      <motion.li key={p.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.025 }}>
                        <Link href={`/product/${p.slug}`} onClick={close} className="flex items-center gap-3 py-3">
                          <SmartImage src={p.images[0]} alt="" className="size-16 shrink-0 rounded-xl bg-mist" />
                          <div className="min-w-0 flex-1">
                            <p className="label text-steel">{categoryOf(p, categories)?.name}</p>
                            <p className="truncate text-[14px] font-semibold">{p.name}</p>
                            <Price price={p.price} compareAt={p.compareAtPrice} />
                          </div>
                          <ArrowUpRight size={18} className="text-steel" />
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                )}
                {results.length > 12 && (
                  <button onClick={() => { close(); router.push(`/shop?q=${encodeURIComponent(query.trim())}`); }} className="mt-4 w-full rounded-full bg-ink py-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
                    See all {results.length} results
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
