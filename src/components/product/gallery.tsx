"use client";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { SmartImage } from "@/components/ui/smart-image";

export function Gallery({ images, name, label }: { images: string[]; name: string; label?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const list = images.length ? images : [null];

  const goTo = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative" aria-roledescription="carousel" aria-label={`${name} images`}>
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setActive(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto bg-mist"
      >
        {list.map((src, i) => (
          <div key={i} className="relative aspect-[4/5] w-full shrink-0 snap-center" role="group" aria-label={`Image ${i + 1} of ${list.length}`}>
            <motion.div
              className="size-full"
              initial={i === 0 ? { scale: 1.08, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <SmartImage src={src} alt={`${name} — view ${i + 1}`} priority={i === 0} label={label} className="size-full" />
            </motion.div>
          </div>
        ))}
      </div>

      {list.length > 1 && (
        <>
          <span className="label absolute right-4 top-[calc(var(--header-h)+12px)] rounded-full bg-white/85 px-2.5 py-1 tabular-nums backdrop-blur">
            {String(active + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
          </span>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
            {list.map((_, i) => (
              <button key={i} onClick={() => goTo(i)} aria-label={`Show image ${i + 1}`} aria-current={i === active} className="grid h-6 place-items-center px-0.5">
                <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-cobalt" : "w-1.5 bg-ink/30"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
