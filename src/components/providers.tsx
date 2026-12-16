"use client";
import { createContext, use, useEffect, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import type { Catalog } from "@/lib/types";
import { useShop } from "@/store/shop";
import { WishlistSync } from "@/components/account/wishlist-sync";

const CatalogContext = createContext<Catalog | null>(null);

export function Providers({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  useEffect(() => {
    void useShop.persist.rehydrate();
  }, []);
  return (
    <CatalogContext value={catalog}>
      <MotionConfig reducedMotion="user">
        <WishlistSync />
        {children}
      </MotionConfig>
    </CatalogContext>
  );
}

export function useCatalog(): Catalog {
  const c = use(CatalogContext);
  if (!c) throw new Error("useCatalog must be used inside <Providers>");
  return c;
}
