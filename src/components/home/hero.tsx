"use client";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCatalog } from "@/components/providers";
import { SmartImage } from "@/components/ui/smart-image";
import { usePrefersReducedMotion } from "@/store/hooks";
import { Headline } from "./headline";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const { settings } = useCatalog();
  const hero = settings.hero;
  const slides = hero.images;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);

  const autoplay = slides.length > 1 && !paused && !reduced;
  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearTimeout(t);
  }, [autoplay, index, slides.length]);

  const go = (dir: number) => setIndex((i) => (i + dir + slides.length) % slides.length);

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label="KSL campaign"
      className="grain relative flex min-h-[min(88svh,780px)] flex-col justify-end overflow-hidden bg-ink text-white"
    >
      {/* Imagery */}
      <motion.div style={{ y: imgY }} className="absolute inset-0">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.9 }, scale: { duration: 7, ease: "linear" } }}
            drag={slides.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => {
              if (info.offset.x < -50) go(1);
              else if (info.offset.x > 50) go(-1);
            }}
          >
            <SmartImage
              src={slides[index]}
              alt={`KSL campaign image ${index + 1} of ${slides.length}`}
              priority={index === 0}
              className="pointer-events-none size-full object-[60%_20%]"
            />
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/60 to-transparent" />
      </motion.div>

      {/* Skewed signature slash, echoing the logo's angle */}
      <motion.span
        aria-hidden
        className="absolute -right-10 top-[22%] h-[46%] w-24 origin-bottom -skew-x-[14deg] bg-cobalt mix-blend-screen"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 1.1, delay: 0.5, ease }}
      />

      {/* Vertical edge label */}
      <p className="label absolute right-3 top-1/2 hidden -translate-y-1/2 rotate-90 text-white/50 min-[380px]:block" aria-hidden>
        {settings.tagline}
      </p>

      {/* Copy */}
      <motion.div style={{ y: textY }} className="relative mx-auto w-full max-w-xl px-5 pb-8 pt-[calc(var(--header-h)+env(safe-area-inset-top,0px)+28px)]">
        <motion.p
          className="label mb-4 flex items-center gap-2 text-white/80"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease }}
        >
          <span className="inline-block h-[2px] w-6 bg-cobalt" />
          {hero.eyebrow}
        </motion.p>
        <h1 className="font-display text-[clamp(3rem,16.5vw,6rem)]">
          {hero.headline.split("\n").map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.04em]">
              <motion.span
                className="block"
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, delay: 0.25 + i * 0.12, ease }}
              >
                <Headline text={line} />
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          className="mt-4 max-w-[30ch] text-[14.5px] leading-relaxed text-white/75"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.75, ease }}
        >
          {hero.body}
        </motion.p>
        <motion.div
          className="mt-6 flex items-center gap-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease }}
        >
          <Link
            href={hero.ctaLink || "/shop"}
            className="group inline-flex h-13 items-center gap-3 rounded-full bg-cobalt py-4 pl-6 pr-2 text-[13px] font-bold uppercase tracking-[0.1em] shadow-[0_12px_32px_-10px_rgba(20,87,255,.9)] transition active:scale-95"
          >
            {hero.ctaLabel}
            <span className="grid size-9 place-items-center rounded-full bg-white text-cobalt transition group-hover:translate-x-0.5">
              <ArrowRight size={16} />
            </span>
          </Link>
          {hero.secondaryLabel && (
            <Link href={hero.secondaryLink || "/shop"} className="px-2 py-3 text-[13px] font-semibold text-white/85 underline decoration-cobalt decoration-2 underline-offset-[6px]">
              {hero.secondaryLabel}
            </Link>
          )}
        </motion.div>

        {slides.length > 1 && (
          <div className="mt-7 flex items-center gap-3">
            <span className="label tabular-nums text-white/60">
              {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </span>
            <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Choose slide">
              {slides.map((_, i) => (
                <button
                  key={i}
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show slide ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className="relative h-6 flex-1"
                >
                  <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/20">
                    {i === index && (
                      <motion.span
                        key={`${index}-${autoplay}`}
                        className="absolute inset-y-0 left-0 bg-white"
                        initial={{ width: autoplay ? "0%" : "100%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: autoplay ? 6 : 0, ease: "linear" }}
                      />
                    )}
                    {i < index && <span className="absolute inset-0 bg-white/60" />}
                  </span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setPaused((p) => !p)}
              className="grid size-8 place-items-center rounded-full bg-white/10"
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
          </div>
        )}
      </motion.div>
    </section>
  );
}
