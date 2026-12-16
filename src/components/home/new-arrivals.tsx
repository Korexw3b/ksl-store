"use client";
import { useCatalog } from "@/components/providers";
import { ProductCard } from "@/components/shop/product-card";
import { ButtonLink } from "@/components/ui/button";
import { categoryOf, newArrivals } from "@/lib/product-utils";
import { SectionHeading } from "./section-heading";

export function NewArrivals() {
  const { products, categories } = useCatalog();
  const list = newArrivals(products, 6);
  if (!list.length) return null;
  return (
    <section className="mx-auto max-w-xl px-4 pt-16" aria-labelledby="new-title">
      <SectionHeading index="03" eyebrow="Just landed" title={<span id="new-title">New<br />arrivals<span className="text-cobalt">.</span></span>} />
      {/* Staggered two-column grid: right column drops for an editorial rhythm */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-7">
        {list.map((p, i) => (
          <div key={p.id} className={i % 2 === 1 ? "translate-y-10" : ""}>
            <ProductCard product={{ ...p, badge: p.badge ?? "New" }} index={i} categoryName={categoryOf(p, categories)?.name} />
          </div>
        ))}
      </div>
      <div className="mt-16 flex justify-center">
        <ButtonLink href="/shop?sort=newest" variant="dark" className="w-full">
          View all new arrivals
        </ButtonLink>
      </div>
    </section>
  );
}
