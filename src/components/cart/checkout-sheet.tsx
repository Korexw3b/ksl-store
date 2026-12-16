"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCatalog } from "@/components/providers";
import { displayPhone, formatNaira, orderReference } from "@/lib/format";
import { buildOrderMessage, whatsappUrl } from "@/lib/whatsapp";
import { useShop } from "@/store/shop";
import type { CartLine } from "./use-cart-lines";

type Step = "details" | "opened";

export function CheckoutSheet({
  open,
  onClose,
  lines,
  subtotal,
}: {
  open: boolean;
  onClose: () => void;
  lines: CartLine[];
  subtotal: number;
}) {
  const { settings, source } = useCatalog();
  const savedName = useShop((s) => s.customerName);
  const setCustomerName = useShop((s) => s.setCustomerName);
  const recordOrderRequest = useShop((s) => s.recordOrderRequest);
  const clearCart = useShop((s) => s.clearCart);
  const [name, setName] = useState(savedName);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("details");
  const [lastUrl, setLastUrl] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setStep("details");
      setName(savedName);
      setError(null);
    }
  }

  const total = settings.deliveryFee != null ? subtotal + settings.deliveryFee : subtotal;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.replace(/\s+/g, " ").trim();
    if (clean.length < 2) return setError("Please enter your name so KSL knows who the order is from.");
    if (clean.length > 80) return setError("Please use a shorter name (80 characters max).");
    if (!lines.length) return setError("Your bag is empty.");
    if (!settings.whatsappBusiness) return setError("WhatsApp ordering is not configured yet. Please try again later.");

    const ref = orderReference();
    const message = buildOrderMessage({
      customerName: clean,
      reference: ref,
      deliveryFee: settings.deliveryFee,
      lines: lines.map((l) => ({
        name: l.product?.name ?? l.item.name,
        variantLabel: l.product?.variantLabel ?? l.item.variantLabel,
        variant: l.item.variant,
        quantity: l.item.quantity,
        unitPrice: l.price,
      })),
    });
    const url = whatsappUrl(settings.whatsappBusiness, message);

    // Open synchronously inside the tap so mobile browsers don't block it.
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) window.location.href = url;

    setCustomerName(clean);
    recordOrderRequest({
      reference: ref,
      createdAt: Date.now(),
      customerName: clean,
      itemCount: lines.reduce((s, l) => s + l.item.quantity, 0),
      subtotal,
      lines: lines.map((l) => ({ name: l.product?.name ?? l.item.name, variant: l.item.variant, quantity: l.item.quantity })),
    });
    setReference(ref);
    setLastUrl(url);
    setStep("opened");
  };

  return (
    <Sheet open={open} onClose={onClose} title={step === "details" ? "Checkout" : "Almost done"}>
      {step === "details" ? (
        <form onSubmit={submit} noValidate className="space-y-5 pb-4">
          <div className="rounded-2xl bg-mist p-4">
            <ul className="space-y-1.5 text-[13px]">
              {lines.map((l) => (
                <li key={l.item.key} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">
                    {l.item.quantity} × {l.product?.name ?? l.item.name}
                    {l.item.variant && <span className="text-steel"> · {l.item.variant}</span>}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{formatNaira(l.price * l.item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-line pt-3 text-[14px] font-bold">
              <span>{settings.deliveryFee != null ? "Total" : "Subtotal"}</span>
              <span className="tabular-nums">{formatNaira(total)}</span>
            </div>
          </div>

          <div>
            <label htmlFor="customer-name" className="label mb-2 block font-semibold">
              Your name <span className="text-cobalt">*</span>
            </label>
            <input
              id="customer-name"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(null); }}
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="send"
              maxLength={80}
              required
              aria-invalid={!!error}
              aria-describedby={error ? "name-error" : "name-help"}
              placeholder="e.g. Ada Okafor"
              className={`h-13 w-full rounded-2xl border bg-white px-4 text-[16px] outline-none transition focus:border-cobalt focus:ring-4 focus:ring-cobalt/15 ${error ? "border-cobalt" : "border-line"}`}
            />
            {error ? (
              <p id="name-error" role="alert" className="mt-2 text-[12.5px] font-medium text-cobalt">{error}</p>
            ) : (
              <p id="name-help" className="mt-2 text-[12px] text-steel">That&apos;s all we need. No account or payment required.</p>
            )}
          </div>

          <ol className="space-y-2 text-[12.5px] text-steel">
            <li>1. We&apos;ll open WhatsApp with your order details filled in.</li>
            <li>2. Review the message and <strong className="text-ink">press Send</strong> to place your order.</li>
            <li>3. KSL confirms availability{settings.deliveryFee == null ? ", delivery and delivery costs" : " and delivery"} in the chat.</li>
          </ol>

          {source === "sample" && (
            <p className="rounded-xl bg-cobalt/[0.08] px-3 py-2 text-[12px] text-cobalt">
              Preview mode: this bag contains sample products. Please don&apos;t send test orders to KSL.
            </p>
          )}

          <Button type="submit" className="w-full">
            <MessageCircle size={18} /> Order via WhatsApp
          </Button>
          <p className="text-center text-[11.5px] text-steel">Sends to KSL WhatsApp Business · {displayPhone(settings.whatsappBusiness)}</p>
        </form>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 pb-4 text-center">
          <CheckCircle2 size={44} className="mx-auto text-cobalt" />
          <div>
            <p className="font-display text-3xl">Press send in WhatsApp</p>
            <p className="mx-auto mt-2 max-w-[34ch] text-[14px] text-steel">
              Your order message is ready in WhatsApp. It is <strong className="text-ink">not sent</strong> until you press Send there.
            </p>
            {reference && <p className="label mt-4 text-ink">Reference · <span className="text-cobalt">{reference}</span></p>}
          </div>
          <div className="space-y-2">
            {lastUrl && (
              <a href={lastUrl} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full bg-cobalt text-[13px] font-bold uppercase tracking-wider text-white">
                <MessageCircle size={17} /> Open WhatsApp again
              </a>
            )}
            <Button
              variant="dark"
              className="w-full"
              onClick={() => { clearCart(); onClose(); }}
            >
              I&apos;ve sent it — clear my bag
            </Button>
            <Button variant="ghost" className="w-full" onClick={onClose}>
              Keep my bag
            </Button>
          </div>
          <p className="text-[12px] text-steel">Your bag stays saved until you clear it.</p>
        </motion.div>
      )}
    </Sheet>
  );
}
