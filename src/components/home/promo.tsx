"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCatalog } from "@/components/providers";
import { SmartImage } from "@/components/ui/smart-image";
import { Reveal } from "@/components/ui/reveal";
import { useNowMinute } from "@/store/hooks";

/** Admin-controlled promotional banner. Hidden unless enabled and within its date window. */
export function Promo() {
  const { settings } = useCatalog();
  const now = useNowMinute();
  const p = settings.promo;
  if (!p.enabled || !p.headline) return null;
  if (p.startsAt || p.endsAt) {
    if (now == null) return null; // dates are checked against the visitor's clock (client only)
    if (p.startsAt && now < Date.parse(p.startsAt)) return null;
    if (p.endsAt && now > Date.parse(p.endsAt)) return null;
  }
  return (
    <section className="mx-auto max-w-xl px-4 pt-16" aria-label="Promotion">
      <Reveal>
        <Link href={p.ctaLink || "/shop"} className="group relative block overflow-hidden rounded-[24px] bg-cobalt text-white">
          <div className="relative aspect-[4/4.4]">
            {p.imageUrl && <SmartImage src={p.imageUrl} alt="" className="absolute inset-0 size-full transition duration-1000 group-hover:scale-105" />}
            <div className="absolute inset-0 bg-gradient-to-t from-cobalt via-cobalt/50 to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 p-6">
            {p.eyebrow && <p className="label mb-2 inline-block -skew-x-6 bg-ink px-2 py-1">{p.eyebrow}</p>}
            <h2 className="font-display text-[clamp(2.4rem,12vw,4rem)]">{p.headline}</h2>
            {p.body && <p className="mt-3 max-w-[32ch] text-[14px] text-white/85">{p.body}</p>}
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[12px] font-bold uppercase tracking-wider text-cobalt">
              {p.ctaLabel || "Shop now"} <ArrowRight size={15} />
            </span>
          </div>
        </Link>
      </Reveal>
    </section>
  );
}
