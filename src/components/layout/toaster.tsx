"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { useToasts } from "@/store/shop";
import { SmartImage } from "@/components/ui/smart-image";

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[90] flex flex-col items-center gap-2 px-3"
      style={{ bottom: "calc(var(--nav-h) + env(safe-area-inset-bottom, 0px) + 18px)" }}
      role="status"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-white p-2.5 pr-3 shadow-[0_16px_40px_-12px_rgba(8,8,8,.35)] ring-1 ring-line"
          >
            {t.image ? (
              <SmartImage src={t.image} alt="" className="size-11 shrink-0 rounded-xl" />
            ) : (
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-cobalt text-white">
                <Check size={18} />
              </span>
            )}
            <div className="min-w-0 flex-1" onClick={() => dismiss(t.id)}>
              <p className="text-[13px] font-bold">{t.title}</p>
              {t.description && <p className="truncate text-[12px] text-steel">{t.description}</p>}
            </div>
            {t.action && (
              <Link href={t.action.href} onClick={() => dismiss(t.id)} className="shrink-0 rounded-full bg-ink px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-white">
                {t.action.label}
              </Link>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
