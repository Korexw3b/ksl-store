import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Terms & conditions" };

export default function TermsPage() {
  return (
    <PageShell eyebrow="Legal" title={<>Terms &amp; <span className="text-cobalt">conditions</span></>}>
      <p className="rounded-xl bg-cobalt/[0.08] p-3 text-[13px] text-cobalt">
        Draft for review: KSL should replace or confirm these terms (returns, delivery, payment) before launch.
      </p>
      <h2>Ordering</h2>
      <p>
        Adding items to your bag and opening WhatsApp does not place an order by itself. An order is placed when you send the WhatsApp message,
        and it is confirmed only when KSL replies to confirm availability, price and delivery arrangements.
      </p>
      <h2>Prices &amp; availability</h2>
      <p>Prices are shown in Nigerian naira (₦). Products are subject to availability, which KSL confirms on WhatsApp.</p>
      <h2>Delivery &amp; payment</h2>
      <p>Delivery options, any delivery costs and payment details are agreed with you directly on WhatsApp before your order is finalised.</p>
    </PageShell>
  );
}
