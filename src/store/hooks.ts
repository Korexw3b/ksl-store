"use client";
import { useSyncExternalStore } from "react";
import { useShop } from "./shop";

const noop = () => () => {};
/** false during SSR and hydration, true afterwards — guards localStorage-backed UI. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** true once the persisted cart/wishlist has loaded from localStorage. */
export function useShopHydrated() {
  return useSyncExternalStore(
    (cb) => useShop.persist.onFinishHydration(cb),
    () => useShop.persist.hasHydrated(),
    () => false,
  );
}

/** Current time rounded to the minute on the client; null on the server/prerender. */
export function useNowMinute(): number | null {
  return useSyncExternalStore(
    (cb) => {
      const t = setInterval(cb, 60_000);
      return () => clearInterval(t);
    },
    () => Math.floor(Date.now() / 60_000) * 60_000,
    () => null,
  );
}
