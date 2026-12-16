"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, MessageCircle, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { useCatalog } from "@/components/providers";
import { SmartImage } from "@/components/ui/smart-image";
import { QuantityStepper } from "@/components/ui/quantity";
import { Button, ButtonLink } from "@/components/ui/button";
import { PreviewNotice } from "@/components/layout/announcement";
import { formatNaira } from "@/lib/format";
import { useShop } from "@/store/shop";
import { useShopHydrated } from "@/store/hooks";
import { CheckoutSheet } from "./checkout-sheet";
import { ISSUE_TEXT, useCartLines } from "./use-cart-lines";

export function CartView() {
  const hydrated = useShopHydrated();
  const { settings } = useCatalog();
  const { lines, valid, subtotal, count, hasIssues } = useCartLines();
  const setQuantity = useShop((s) => s.setQuantity);
  const remove = useShop((s) => s.removeFromCart);
  const clear = useShop((s) => s.clearCart);
  const [confirmClear, setConfirmClear] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-xl space-y-3 px-4 pt-[calc(var(--header-h)+24px)] pb-nav">
        <div className="skeleton h-14 w-1/2 rounded-xl" />
        {[0, 1].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-nav pt-[calc(var(--header-h)+24px)]">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-[clamp(3rem,16vw,5rem)]">
          Your <span className="text-cobalt">bag</span>
        </h1>
        {lines.length > 0 && (
          <span className="label mb-2 text-steel">{count} {count === 1 ? "item" : "items"}</span>
        )}
      </div>

      {lines.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8 rounded-[28px] bg-mist px-6 py-14 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-white shadow-sm">
            <ShoppingBag size={30} strokeWidth={1.5} />
          </div>
          <p className="font-display mt-6 text-3xl">Your bag is empty</p>
          <p className="mx-auto mt-2 max-w-[28ch] text-[14px] text-steel">Find something that speaks to your style — then order in minutes on WhatsApp.</p>
          <ButtonLink href="/shop" className="mt-7">
            Start shopping <ArrowRight size={16} />
          </ButtonLink>
        </motion.div>
      ) : (
        <>
          <PreviewNotice className="mt-4" />
          <ul className="mt-5 space-y-3">
            <AnimatePresence initial={false}>
              {lines.map(({ item, product, price, max, issue }) => (
                <motion.li
                  key={item.key}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -60, transition: { duration: 0.25 } }}
                  className={`flex gap-3 rounded-[20px] border p-2.5 ${issue ? "border-cobalt/40 bg-cobalt/[0.03]" : "border-line"}`}
                >
                  <Link href={product ? `/product/${product.slug}` : "/shop"} className="shrink-0">
                    <SmartImage src={product?.images[0] ?? item.image} alt={item.name} className={`h-28 w-24 rounded-[14px] bg-mist ${issue ? "opacity-50" : ""}`} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={product ? `/product/${product.slug}` : "/shop"} className="line-clamp-2 text-[14px] font-semibold leading-snug">
                          {product?.name ?? item.name}
                        </Link>
                        {item.variant && (
                          <p className="mt-0.5 text-[12px] text-steel">
                            {(product?.variantLabel ?? item.variantLabel ?? "Option").replace(/\s*\(.*\)/, "")}: <span className="font-semibold text-ink">{item.variant}</span>
                          </p>
                        )}
                        <p className="mt-0.5 text-[12px] text-steel">{formatNaira(price)} each</p>
                      </div>
                      <button onClick={() => remove(item.key)} className="-mr-1 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-steel transition hover:bg-mist hover:text-ink" aria-label={`Remove ${item.name}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {issue && (
                      <p className="mt-1.5 flex items-center gap-1 text-[12px] font-semibold text-cobalt" role="alert">
                        <AlertCircle size={13} /> {ISSUE_TEXT[issue]}
                        {issue === "exceeds-stock" && ` (max ${max})`}
                      </p>
                    )}
                    <div className="mt-auto flex items-end justify-between pt-2">
                      {issue && issue !== "exceeds-stock" ? (
                        <button onClick={() => remove(item.key)} className="text-[12px] font-bold text-cobalt underline underline-offset-4">Remove item</button>
                      ) : issue === "exceeds-stock" ? (
                        <button onClick={() => setQuantity(item.key, max)} className="text-[12px] font-bold text-cobalt underline underline-offset-4">Set to {max}</button>
                      ) : (
                        <QuantityStepper size="sm" value={item.quantity} max={max} onChange={(n) => setQuantity(item.key, n)} label={`Quantity for ${item.name}`} />
                      )}
                      <motion.span key={price * item.quantity} initial={{ scale: 1.15, color: "#1457FF" }} animate={{ scale: 1, color: "#080808" }} className="text-[15px] font-bold tabular-nums">
                        {formatNaira(price * item.quantity)}
                      </motion.span>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div className="mt-3 flex justify-end">
            {confirmClear ? (
              <div className="flex items-center gap-2 text-[12.5px]">
                <span className="text-steel">Remove everything?</span>
                <button onClick={() => { clear(); setConfirmClear(false); }} className="rounded-full bg-ink px-3 py-1.5 font-bold text-white">Yes, clear</button>
                <button onClick={() => setConfirmClear(false)} className="rounded-full bg-mist px-3 py-1.5 font-bold">Cancel</button>
              </div>
            ) : (
              <button onClick={() => setConfirmClear(true)} className="text-[12.5px] font-semibold text-steel underline underline-offset-4 hover:text-ink">Clear bag</button>
            )}
          </div>

          <section aria-labelledby="summary-title" className="mt-6 overflow-hidden rounded-[24px] bg-ink text-white">
            <div className="p-5">
              <h2 id="summary-title" className="font-display text-3xl">Order summary</h2>
              <dl className="mt-4 space-y-2.5 text-[14px]">
                <div className="flex justify-between"><dt className="text-white/65">Subtotal ({count} {count === 1 ? "item" : "items"})</dt><dd className="font-semibold tabular-nums">{formatNaira(subtotal)}</dd></div>
                <div className="flex justify-between gap-6">
                  <dt className="text-white/65">Delivery</dt>
                  <dd className="text-right font-semibold">{settings.deliveryFee != null ? formatNaira(settings.deliveryFee) : <span className="text-[12.5px] font-medium text-white/80">Confirmed on WhatsApp</span>}</dd>
                </div>
                {settings.deliveryFee != null && (
                  <div className="flex justify-between border-t border-white/15 pt-3 text-[16px]"><dt className="font-bold">Total</dt><dd className="font-bold tabular-nums">{formatNaira(subtotal + settings.deliveryFee)}</dd></div>
                )}
              </dl>
              {settings.deliveryFee == null && (
                <p className="mt-4 rounded-xl bg-white/[0.07] p-3 text-[12.5px] leading-relaxed text-white/70">
                  Delivery arrangements and any delivery costs will be confirmed with you on WhatsApp before your order is finalised.
                </p>
              )}
              {hasIssues && (
                <p className="mt-3 rounded-xl bg-cobalt/20 p-3 text-[12.5px] text-white" role="alert">
                  Some items need attention. Items marked above are excluded until resolved.
                </p>
              )}
            </div>
            <div className="bg-white/[0.04] p-4">
              <Button className="w-full" onClick={() => setCheckoutOpen(true)} disabled={valid.length === 0}>
                <MessageCircle size={18} /> Checkout via WhatsApp
              </Button>
              <p className="mt-2.5 text-center text-[11.5px] text-white/50">No account or online payment needed</p>
            </div>
          </section>
          <CheckoutSheet open={checkoutOpen} onClose={() => setCheckoutOpen(false)} lines={valid} subtotal={subtotal} />
        </>
      )}
    </div>
  );
}
