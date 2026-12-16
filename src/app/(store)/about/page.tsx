import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "About", description: "KSL — Korex Smart Luxury. Style Into Confidence." };

export default function AboutPage() {
  return (
    <PageShell eyebrow="About KSL" title={<>Style into <span className="text-cobalt">confidence.</span></>}>
      <p className="text-lg font-semibold">KSL — Korex Smart Luxury — brings together sneakers, wristwatches, caps and accessories for people who treat style as self-expression.</p>
      <p>
        KSL brings together fashion essentials that help you express your individuality. From everyday sneakers to carefully selected
        wristwatches and accessories, discover pieces that complement your personal style.
      </p>
      <h2>Smart</h2>
      <p>Ordering should be simple. Browse, add what you love to your bag, and send your order on WhatsApp. No account or online payment required.</p>
      <h2>Luxury</h2>
      <p>Luxury is how a piece makes you feel. We focus on clean design, considered details and pieces that work across your wardrobe.</p>
      <h2>Confidence</h2>
      <p>The right pieces help you walk into any room as yourself. That&apos;s what KSL is for.</p>
      <div className="pt-4"><ButtonLink href="/shop">Shop the collection</ButtonLink></div>
    </PageShell>
  );
}
