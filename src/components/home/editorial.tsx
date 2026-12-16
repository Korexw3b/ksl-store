"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useCatalog } from "@/components/providers";
import { SmartImage } from "@/components/ui/smart-image";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

export function Editorial() {
  const { settings } = useCatalog();
  const story = settings.story;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yBig = useTransform(scrollYProgress, [0, 1], ["-6%", "8%"]);
  const ySmall = useTransform(scrollYProgress, [0, 1], ["30%", "-30%"]);
  const xWord = useTransform(scrollYProgress, [0, 1], ["10%", "-35%"]);

  const words = story.heading.trim().split(/\s+/);
  const last = words.pop();

  return (
    <section ref={ref} className="grain relative mt-24 overflow-hidden bg-ink pb-20 pt-16 text-white" aria-labelledby="story-title">
      <motion.p style={{ x: xWord }} className="font-display pointer-events-none whitespace-nowrap text-[34vw] leading-none text-white/[0.05] sm:text-[180px]" aria-hidden>
        Confidence Confidence
      </motion.p>

      <div className="relative mx-auto -mt-[16vw] max-w-xl px-5 sm:-mt-20">
        <Reveal>
          <p className="label mb-3 flex items-center gap-2 text-white/55">
            <span className="text-cobalt">04</span>
            <span className="h-px w-5 bg-white/30" /> The KSL philosophy
          </p>
          <h2 id="story-title" className="font-display text-[clamp(2.6rem,13vw,4.4rem)]">
            {words.join(" ")} <span className="text-cobalt">{last}</span>
          </h2>
        </Reveal>

        <div className="relative mt-10 h-[118vw] max-h-[620px]">
          <motion.div style={{ y: yBig }} className="absolute left-0 top-0 h-[85%] w-[74%] overflow-hidden rounded-[22px]">
            <SmartImage src={story.imageUrl} alt="KSL lifestyle editorial" className="size-full" />
          </motion.div>
          <motion.div
            style={{ y: ySmall }}
            className="absolute bottom-0 right-0 h-[48%] w-[50%] overflow-hidden rounded-[18px] ring-[6px] ring-ink"
          >
            <SmartImage src={story.secondaryImageUrl} alt="KSL detail" className="size-full" />
          </motion.div>
          <span className="absolute right-[8%] top-[10%] h-28 w-4 -skew-x-[14deg] bg-cobalt" aria-hidden />
          <p className="label absolute right-0 top-[30%] w-[22%] text-white/50">Worn with intent.</p>
        </div>

        <Reveal className="mt-10">
          <p className="text-[15.5px] leading-relaxed text-white/75">{story.body}</p>
          <ButtonLink href="/about" variant="light" className="mt-7">
            Our story
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
