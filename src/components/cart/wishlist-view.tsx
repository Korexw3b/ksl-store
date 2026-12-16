"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Heart, X } from "lucide-react";
import { useCatalog } from "@/components/providers";
import { SmartImage } from "@/components/ui/smart-image";
import { Price } from "@/components/ui/price";
import { Button, ButtonLink } from "@/components/ui/button";
import { useAddToCart } from "@/components/shop/use-add-to-cart";
import { categoryOf, hasVariants, isInStock } from "@/lib/product-utils";
import { useShop } from "@/store/shop";
import { useShopHydrated } from "@/store/hooks";

export function WishlistView() {
  const hydrated = useShopHydrated();
  const { products, categories } = useCatalog();
  const ids = useShop((s) => s.wishlist);
  const remove = useShop((s) => s.removeFromWishlist);
  const addToCart = useAddToCart();
  const saved = ids.map((id) => ({ id, product: products.find((p) => p.id === id) ?? null }));

  if (!hydrated) {
    return <div className="mx-auto max-w-xl px-4 pb-nav pt-[calc(var(--header-h)+24px)]"><div className="skeleton h-14 w-1/2 rounded-xl" /></div>;
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-nav pt-[calc(var(--header-h)+24px)]">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-[clamp(3rem,16vw,5rem)]">
          Wish<span className="text-cobalt">list</span>
        </h1>
        {saved.length > 0 && <span className="label mb-2 text-steel">{saved.length} saved</span>}
      </div>

      {saved.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8 rounded-[28px] bg-mist px-6 py-14 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-white shadow-sm">
            <Heart size={30} strokeWidth={1.5} className="text-cobalt" />
          </div>
          <p className="font-display mt-6 text-3xl">Nothing saved yet</p>
          <p className="mx-auto mt-2 max-w-[28ch] text-[14px] text-steel">Tap the heart on any product to keep it here for later.</p>
          <ButtonLink href="/shop" className="mt-7">Explore the shop <ArrowRight size={16} /></ButtonLink>
        </motion.div>
      ) : (
        <ul className="mt-6 space-y-3">
          <AnimatePresence initial={false}>
            {saved.map(({ id, product }) => (
              <motion.li key={id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60 }} className="flex gap-3 rounded-[20px] border border-line p-2.5">
                {product ? (
                  <>
                    <Link href={`/product/${product.slug}`} className="shrink-0">
                      <SmartImage src={product.images[0]} alt={product.name} className="h-32 w-26 rounded-[14px] bg-mist" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/product/${product.slug}`} className="min-w-0">
                          <p className="label text-steel">{categoryOf(product, categories)?.name}</p>
                          <p className="mt-0.5 line-clamp-2 text-[14px] font-semibold leading-snug">{product.name}</p>
                          <Price price={product.price} compareAt={product.compareAtPrice} className="mt-1" />
                        </Link>
                        <button onClick={() => remove(id)} className="-mr-1 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-steel hover:bg-mist" aria-label={`Remove ${product.name} from wishlist`}>
                          <X size={16} />
                        </button>
                      </div>
                      <Button
                        variant={isInStock(product) ? "dark" : "ghost"}
                        className="mt-auto h-10 self-start px-4 text-[11px]"
                        disabled={!isInStock(product)}
                        onClick={() => addToCart(product)}
                      >
                        {!isInStock(product) ? "Sold out" : hasVariants(product) ? `Choose ${product.variantLabel?.replace(/\s*\(.*\)/, "").toLowerCase()} & add` : "Add to bag"}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 items-center justify-between gap-3 px-2 py-3">
                    <p className="text-[13px] text-steel">This product is no longer available.</p>
                    <button onClick={() => remove(id)} className="text-[12px] font-bold text-cobalt underline underline-offset-4">Remove</button>
                  </div>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
