"use client";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { useCatalog } from "@/components/providers";
import { displayPhone } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";
import { useHydrated } from "@/store/hooks";

function Year() {
  const hydrated = useHydrated();
  return <>{hydrated ? new Date().getFullYear() : 2026}</>;
}

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  facebook: "Facebook",
  youtube: "YouTube",
};

export function Footer() {
  const { settings, categories } = useCatalog();
  const socials = Object.entries(settings.socials).filter(([, url]) => url);
  const linkCls = "text-[13px] text-white/70 transition hover:text-white";

  return (
    <footer className="grain relative overflow-hidden bg-ink pb-nav text-white">
      <div className="mx-auto max-w-xl px-5 pt-14">
        <div className="flex items-end justify-between gap-4">
          <Logo tone="light" height={52} srcOverride={settings.logoLightUrl} />
          <p className="label text-right text-white/50">{settings.tagline}</p>
        </div>

        <a
          href={whatsappUrl(settings.whatsappBusiness, "Hello KSL! I have a question.")}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 flex items-center justify-between rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 transition hover:bg-white/10"
        >
          <span className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-cobalt">
              <MessageCircle size={18} />
            </span>
            <span>
              <span className="block text-[13px] font-bold">Chat with KSL on WhatsApp</span>
              <span className="block text-[12px] text-white/60">{displayPhone(settings.whatsappBusiness)}</span>
            </span>
          </span>
          <ArrowUpRight size={18} className="text-white/60" />
        </a>

        <div className="mt-10 grid grid-cols-2 gap-8">
          <div>
            <p className="label mb-3 text-cobalt">Shop</p>
            <ul className="space-y-2.5">
              <li><Link href="/shop" className={linkCls}>All products</Link></li>
              <li><Link href="/shop?sort=newest" className={linkCls}>New arrivals</Link></li>
              {categories.map((c) => (
                <li key={c.id}><Link href={`/shop?category=${c.slug}`} className={linkCls}>{c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-3 text-cobalt">KSL</p>
            <ul className="space-y-2.5">
              <li><Link href="/about" className={linkCls}>About</Link></li>
              <li><Link href="/contact" className={linkCls}>Contact</Link></li>
              <li><Link href="/account" className={linkCls}>Account</Link></li>
              <li><Link href="/privacy" className={linkCls}>Privacy policy</Link></li>
              <li><Link href="/terms" className={linkCls}>Terms &amp; conditions</Link></li>
            </ul>
            {socials.length > 0 && (
              <>
                <p className="label mb-3 mt-8 text-cobalt">Follow</p>
                <ul className="space-y-2.5">
                  {socials.map(([k, url]) => (
                    <li key={k}>
                      <a href={url} target="_blank" rel="noopener noreferrer" className={linkCls}>{SOCIAL_LABELS[k] ?? k}</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        <p className="font-display pointer-events-none mt-12 select-none text-[29vw] leading-[0.78] text-white/[0.06] sm:text-[140px]" aria-hidden>
          KSL
        </p>
        <div className="flex items-center justify-between border-t border-white/10 py-5 text-[11px] text-white/45">
          <span>© <Year /> KSL — Korex Smart Luxury</span>
          <span>All rights reserved</span>
        </div>
      </div>
    </footer>
  );
}
