"use client";
import { AnimatePresence, motion } from "motion/react";

export function CountBadge({ count, className = "", inverted = false }: { count: number; className?: string; inverted?: boolean }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.3, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className={`absolute grid h-[17px] min-w-[17px] place-items-center rounded-full px-1 text-[10px] font-bold leading-none tabular-nums ${inverted ? "bg-white text-cobalt" : "bg-cobalt text-white"} ${className}`}
          aria-hidden
        >
          {count > 99 ? "99+" : count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
