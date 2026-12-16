"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronLeft, MessageCircle, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCatalog } from "@/components/providers";
import { Gallery } from "./gallery";
import { VariantPicker } from "@/components/shop/variant-picker";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { ProductCard } from "@/components/shop/product-card";
import { useAddToCart } from "@/components/shop/use-add-to-cart";
import { QuantityStepper } from "@/components/ui/quantity";
import { Price } from "@/components/ui/price";
import { Button } from "@/components/ui/button";
import { PreviewNotice } from "@/components/layout/announcement";
import { availableStock, categoryOf, hasVariants, isInStock, isOnSale } from "@/lib/product-utils";
import { formatNaira } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";
import type { Product } from "@/lib/types";

export function ProductView({ product }: { product: Product }) {
  const { products, categories, settings } = useCatalog();
  const router = useRouter();
  const addToCart = useAddToCart();
  const category = categoryOf(product, categories);
  const needsVariant = hasVariants(product);
  const [variant, setVariant] = useState<string | null>(
    needsVariant && product.variants.length === 1 ? product.variants[0].name : null,
  );
  const [rawQty, setQty] = useState(1);
  const [variantError, setVariantError] = useState(false);
  const [added, setAdded] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [ctaVisible, setCtaVisible] = useState(true);

  const inStock = isInStock(product);
  const stock = availableStock(product, variant);
  const maxQty = Math.max(1, Math.min(99, Number.isFinite(stock) ? stock : 99));
  const lowStock = product.trackStock && Number.isFinite(stock) && stock > 0 && stock <= 3;

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCtaVisible(e.isIntersecting || e.boundingClientRect.top > 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const qty = Math.min(rawQty, maxQty);

  const handleAdd = () => {
    if (needsVariant && !variant) {
      setVariantError(true);
      ctaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (addToCart(product, variant, qty)) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    }
  };

  const related = products.filter((p) => p.id !== product.id && p.categoryId === product.categoryId).slice(0, 6);
  const fallbackRelated = related.length ? related : products.filter((p) => p.id !== product.id).slice(0, 6);
  const soldOutVariant = needsVariant && variant != null && stock <= 0;

  const addLabel = !inStock ? "Sold out" : soldOutVariant ? "Size sold out" : added ? "Added ✓" : "Add to bag";

  return (
    <div className="pb-nav">
      <div className="relative">
        <Gallery images={product.images} name={product.name} label={category?.name} />
        <button
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/shop"))}
          className="absolute left-4 top-[calc(var(--header-h)+10px)] grid size-10 place-items-center rounded-full bg-white/85 shadow-sm backdrop-blur transition active:scale-90"
          aria-label="Go back"
        >
          <ChevronLeft size={20} />
        </button>
      </div>

      <div className="relative mx-auto -mt-6 max-w-xl rounded-t-[28px] bg-white px-5 pt-6">
        <nav aria-label="Breadcrumb" className="label flex flex-wrap items-center gap-1.5 text-steel">
          <Link href="/" className="hover:text-ink">Home</Link>/
          <Link href="/shop" className="hover:text-ink">Shop</Link>
          {category && (<>/<Link href={`/shop?category=${category.slug}`} className="text-cobalt">{category.name}</Link></>)}
        </nav>

        <div className="mt-3 flex items-start justify-between gap-4">
          <motion.h1
            className="font-display text-[clamp(2.2rem,11vw,3.4rem)]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            {product.name}
          </motion.h1>
          <WishlistButton productId={product.id} productName={product.name} variant="plain" size={20} className="mt-1 shrink-0" />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Price price={product.price} compareAt={product.compareAtPrice} size="lg" />
          {isOnSale(product) && (
            <span className="label -skew-x-6 rounded bg-cobalt px-2 py-1 text-white">
              Save {formatNaira(product.compareAtPrice! - product.price)}
            </span>
          )}
          {product.badge && <span className="label rounded bg-ink px-2 py-1 text-white">{product.badge}</span>}
        </div>

        <p className={`mt-3 flex items-center gap-2 text-[13px] font-semibold ${inStock ? "text-ink" : "text-steel"}`}>
          <span className={`size-2 rounded-full ${!inStock || soldOutVariant ? "bg-steel" : lowStock ? "bg-cobalt animate-pulse" : "bg-emerald-500"}`} />
          {!inStock ? "Currently sold out" : soldOutVariant ? `${variant} is sold out` : lowStock ? `Only ${stock} left` : "In stock"}
        </p>

        <PreviewNotice className="mt-4" />

        <div ref={ctaRef} className="mt-6 space-y-5">
          {needsVariant && (
            <VariantPicker
              product={product}
              value={variant}
              error={variantError}
              onChange={(v) => { setVariant(v); setVariantError(false); }}
            />
          )}
          <div className="flex items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} max={maxQty} />
            <motion.div className="flex-1" whileTap={{ scale: 0.97 }}>
              <Button className="w-full" onClick={handleAdd} disabled={!inStock || soldOutVariant} aria-live="polite">
                <ShoppingBag size={17} /> {addLabel}
              </Button>
            </motion.div>
          </div>
          <a
            href={whatsappUrl(settings.whatsappBusiness, `Hello KSL! I'm interested in "${product.name}"${variant ? ` (${product.variantLabel}: ${variant})` : ""}. Is it available?`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full border border-line py-3 text-[13px] font-semibold transition hover:border-ink"
          >
            <MessageCircle size={16} className="text-cobalt" /> Ask about this on WhatsApp
          </a>
        </div>

        {product.description && (
          <section className="mt-9">
            <h2 className="label mb-3 font-semibold text-steel">Description</h2>
            <p className="whitespace-pre-line text-[15px] leading-relaxed text-char">{product.description}</p>
          </section>
        )}

        <div className="mt-8 divide-y divide-line border-y border-line">
          {product.specs.length > 0 && (
            <details className="group py-1" open>
              <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-[14px] font-bold">
                Specifications <ChevronDown size={18} className="transition group-open:rotate-180" />
              </summary>
              <dl className="pb-4">
                {product.specs.map((s) => (
                  <div key={s.label} className="flex justify-between gap-4 py-2 text-[13.5px]">
                    <dt className="text-steel">{s.label}</dt>
                    <dd className="text-right font-semibold">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          <details className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-[14px] font-bold">
              Ordering &amp; delivery <ChevronDown size={18} className="transition group-open:rotate-180" />
            </summary>
            <p className="pb-4 text-[13.5px] leading-relaxed text-steel">
              Add items to your bag and check out via WhatsApp — just enter your name. The KSL team will confirm availability
              {settings.deliveryFee != null ? ` and delivery (${formatNaira(settings.deliveryFee)})` : ", delivery arrangements and any delivery costs"} with you directly in the chat.
            </p>
          </details>
        </div>
      </div>

      {fallbackRelated.length > 0 && (
        <section className="mt-14" aria-labelledby="related-title">
          <div className="mx-auto max-w-xl px-5">
            <h2 id="related-title" className="font-display mb-5 text-4xl">
              You may <span className="text-cobalt">also like</span>
            </h2>
          </div>
          <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2">
            {fallbackRelated.map((p, i) => (
              <div key={p.id} className="w-[46%] max-w-[220px] shrink-0 snap-start">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sticky purchase bar — docks directly above the bottom navigation once the main CTA scrolls away */}
      <AnimatePresence>
        {!ctaVisible && inStock && (
          <motion.div
            className="fixed inset-x-0 z-40 px-3"
            style={{ bottom: "calc(var(--nav-h) + env(safe-area-inset-bottom, 0px) + 14px)" }}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            <div className="mx-auto flex max-w-md items-center gap-3 rounded-[20px] bg-white p-2 pl-4 shadow-[0_14px_36px_-12px_rgba(8,8,8,.4)] ring-1 ring-line">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-semibold">{product.name}</p>
                <p className="text-[12px] text-steel">
                  {formatNaira(product.price)}
                  {variant ? ` · ${variant}` : needsVariant ? ` · Select ${product.variantLabel?.toLowerCase()}` : ""}
                </p>
              </div>
              <Button className="h-11 px-5" onClick={handleAdd} disabled={soldOutVariant}>
                {added ? "Added ✓" : needsVariant && !variant ? "Select" : "Add to bag"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
