"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { useCatalog } from "@/components/providers";
import { SectionHeading } from "./section-heading";

const pillars = [
  { k: "Curated", t: "Every piece is selected to work with real wardrobes — not just to fill a shelf." },
  { k: "Considered", t: "Clean lines, quality finishes and details that hold up to everyday wear." },
  { k: "Confident", t: "Style is personal. We bring the pieces; you bring the attitude." },
];

export function BrandExperience() {
  const { categories } = useCatalog();
  const names = categories.map((c) => c.name);
  const ticker = [...names, ...names];

  return (
    <section className="overflow-x-clip pt-24" aria-labelledby="experience-title">
      <div className="-rotate-2 overflow-hidden border-y-2 border-ink bg-white py-3">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
          {[...ticker, ...ticker].map((n, i) => (
            <span key={i} className="font-display flex items-center gap-8 text-4xl" aria-hidden={i >= names.length}>
              {n}
              <span className="inline-block h-5 w-8 -skew-x-[20deg] bg-cobalt" />
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-xl px-4 pt-16">
        <SectionHeading index="05" eyebrow="The KSL experience" title={<span id="experience-title">Smart.<br /><span className="text-cobalt">Luxury.</span><br />Yours.</span>} />
        <ol className="mt-2 divide-y divide-line border-y border-line">
          {pillars.map((p, i) => (
            <motion.li
              key={p.k}
              className="grid grid-cols-[48px_1fr] gap-3 py-6"
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="font-display text-3xl text-cobalt">0{i + 1}</span>
              <div>
                <h3 className="font-display text-2xl">{p.k}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-steel">{p.t}</p>
              </div>
            </motion.li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?category=${c.slug}`} className="rounded-full border border-ink px-4 py-2.5 text-[12px] font-bold uppercase tracking-wider transition hover:bg-ink hover:text-white">
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
