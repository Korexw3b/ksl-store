"use client";
import { motion, useScroll } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { useCatalog } from "@/components/providers";
import { ProductCard } from "@/components/shop/product-card";
import { categoryOf, featured } from "@/lib/product-utils";
import { SectionHeading } from "./section-heading";

export function Featured() {
  const { products, categories } = useCatalog();
  const list = featured(products);
  const track = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: track });
  if (!list.length) return null;

  const scrollBy = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: "smooth" });
  };

  return (
    <section className="pt-16" aria-labelledby="featured-title">
      <div className="mx-auto max-w-xl px-4">
        <SectionHeading index="02" eyebrow="Featured" title={<span id="featured-title">Spotlight<br /><span className="text-outline text-ink">pieces</span></span>} href="/shop?sort=featured" />
      </div>
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2"
        aria-roledescription="carousel"
        aria-label="Featured products"
      >
        {list.map((p, i) => (
          <div key={p.id} className="w-[68%] max-w-[300px] shrink-0 snap-start" role="group" aria-label={`${i + 1} of ${list.length}`}>
            <ProductCard product={p} index={i} categoryName={categoryOf(p, categories)?.name} aspect="aspect-[3/4]" />
          </div>
        ))}
        <div className="w-1 shrink-0" aria-hidden />
      </div>
      <div className="mx-auto mt-4 flex max-w-xl items-center gap-4 px-4">
        <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
          <motion.span className="absolute inset-y-0 left-0 w-full origin-left bg-cobalt" style={{ scaleX: scrollXProgress }} />
        </div>
        <div className="flex gap-2">
          <button onClick={() => scrollBy(-1)} className="grid size-10 place-items-center rounded-full border border-line transition active:scale-90" aria-label="Previous products">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => scrollBy(1)} className="grid size-10 place-items-center rounded-full bg-ink text-white transition active:scale-90" aria-label="Next products">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
