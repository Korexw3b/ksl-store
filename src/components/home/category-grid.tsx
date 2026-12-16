"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useCatalog } from "@/components/providers";
import { SmartImage } from "@/components/ui/smart-image";
import { SectionHeading } from "./section-heading";

// Asymmetric bento: tall feature tile, two stacked tiles, one wide banner — repeats for extra categories.
const layout = [
  "row-span-2 aspect-auto",
  "aspect-[4/3.6]",
  "aspect-[4/3.6]",
  "col-span-2 aspect-[16/8]",
];

export function CategoryGrid() {
  const { categories, products } = useCatalog();
  if (!categories.length) return null;

  return (
    <section className="mx-auto max-w-xl px-4 pt-14" aria-labelledby="shop-by-category">
      <SectionHeading index="01" eyebrow="Shop by category" title={<span id="shop-by-category">The <span className="text-cobalt">Edit</span></span>} href="/shop" linkLabel="All" />
      <div className="grid grid-cols-2 gap-2.5">
        {categories.map((c, i) => {
          const count = products.filter((p) => p.categoryId === c.id).length;
          const image = c.imageUrl || products.find((p) => p.categoryId === c.id)?.images[0];
          return (
            <motion.div
              key={c.id}
              className={layout[i % layout.length]}
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                href={`/shop?category=${c.slug}`}
                className="group relative block size-full min-h-[150px] overflow-hidden rounded-[20px] bg-char text-white active:scale-[0.98] transition-transform"
              >
                <SmartImage src={image} alt="" label={c.name} className="absolute inset-0 size-full transition duration-[900ms] ease-out group-hover:scale-110 group-active:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                <span className="label absolute left-3 top-3 rounded-full bg-white/15 px-2 py-1 text-white backdrop-blur">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-[clamp(1.25rem,6.2vw,2.2rem)] break-words">{c.name}</h3>
                    <p className="mt-1 text-[11px] text-white/70">{count} {count === 1 ? "piece" : "pieces"}</p>
                  </div>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-ink transition duration-300 group-hover:rotate-45 group-hover:bg-cobalt group-hover:text-white">
                    <ArrowUpRight size={17} />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
