import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/shop-view";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop sneakers, wristwatches, caps and accessories from KSL.",
};

function ShopSkeleton() {
  return (
    <div className="mx-auto max-w-xl px-4 pb-nav pt-[calc(var(--header-h)+24px)]">
      <div className="skeleton h-16 w-2/3 rounded-xl" />
      <div className="skeleton mt-8 h-11 rounded-full" />
      <div className="mt-8 grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton aspect-[4/5] rounded-[18px]" />)}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopView />
    </Suspense>
  );
}
