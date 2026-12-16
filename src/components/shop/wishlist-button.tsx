"use client";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import { useShop, useToasts } from "@/store/shop";
import { useHydrated } from "@/store/hooks";

export function WishlistButton({
  productId,
  productName,
  className = "",
  size = 18,
  variant = "float",
}: {
  productId: string;
  productName: string;
  className?: string;
  size?: number;
  variant?: "float" | "plain";
}) {
  const hydrated = useHydrated();
  const saved = useShop((s) => s.wishlist.includes(productId)) && hydrated;
  const toggle = useShop((s) => s.toggleWishlist);
  const push = useToasts((s) => s.push);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.8 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const nowSaved = toggle(productId);
        push({
          title: nowSaved ? "Saved to wishlist" : "Removed from wishlist",
          description: productName,
          action: nowSaved ? { label: "View", href: "/wishlist" } : undefined,
        });
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      className={`${className.includes("absolute") ? "" : "relative"} grid place-items-center rounded-full transition ${
        variant === "float" ? "size-9 bg-white/90 text-ink shadow-sm backdrop-blur" : "size-11 bg-mist"
      } ${className}`}
    >
      <Heart size={size} strokeWidth={1.8} className={saved ? "fill-cobalt text-cobalt" : ""} />
      <AnimatePresence>
        {saved && (
          <motion.span
            key="burst"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-cobalt"
            initial={{ scale: 0.6, opacity: 1 }}
            animate={{ scale: 1.7, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}
