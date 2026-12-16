import type { StoreSettings } from "./types";

/**
 * Temporary stock photography (Unsplash licence: free for commercial use).
 * Replace with KSL's own photography from the admin dashboard, or drop files
 * into /public/images/* and reference them as "/images/...".
 */
export const unsplash = (id: string, w = 1000) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const BRAND = {
  name: "KSL",
  fullName: "Korex Smart Luxury",
  tagline: "Style Into Confidence.",
  logoBlack: "/images/brand/ksl-logo-black.png",
  logoWhite: "/images/brand/ksl-logo-white.png",
  /** width / height of the trimmed logo files */
  logoRatio: 1547 / 1058,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "KSL — Korex Smart Luxury",
  tagline: "Style Into Confidence.",
  logoUrl: null,
  logoLightUrl: null,
  // WhatsApp Business is the default checkout destination.
  whatsappBusiness: "2347057369433",
  whatsappRegular: "2347041588332",
  contactEmail: "",
  contactPhone: "",
  contactAddress: "",
  socials: { instagram: "", tiktok: "", x: "", facebook: "", youtube: "" },
  deliveryFee: null,
  announcement: {
    enabled: true,
    text: "Order in minutes — checkout directly on WhatsApp",
    link: "/shop",
  },
  hero: {
    eyebrow: "Korex Smart Luxury",
    headline: "KSL\nMore than\njust *style.*",
    body: "Discover premium sneakers, wristwatches and lifestyle essentials designed to elevate your look.",
    ctaLabel: "Shop now",
    ctaLink: "/shop",
    secondaryLabel: "New arrivals",
    secondaryLink: "/shop?sort=newest",
    images: [
      unsplash("1617137968427-85924c800a22", 1200),
      unsplash("1515886657613-9f3515b0c78f", 1200),
      unsplash("1509631179647-0177331693ae", 1200),
    ],
  },
  promo: {
    enabled: false,
    eyebrow: "Limited",
    headline: "",
    body: "",
    imageUrl: "",
    ctaLabel: "Shop the edit",
    ctaLink: "/shop",
    startsAt: null,
    endsAt: null,
  },
  story: {
    heading: "More than just what you wear.",
    body: "KSL brings together fashion essentials that help you express your individuality. From everyday sneakers to carefully selected wristwatches and accessories, discover pieces that complement your personal style.",
    imageUrl: unsplash("1490481651871-ab68de25d43d", 1200),
    secondaryImageUrl: unsplash("1523275335684-37898b6baf30", 800),
  },
  updatedAt: null,
};

/** Deep-merge stored settings over defaults so new fields always exist. */
export function mergeSettings(stored: unknown): StoreSettings {
  const s = (stored && typeof stored === "object" ? stored : {}) as Partial<StoreSettings>;
  const d = DEFAULT_SETTINGS;
  return {
    ...d,
    ...s,
    socials: { ...d.socials, ...(s.socials ?? {}) },
    announcement: { ...d.announcement, ...(s.announcement ?? {}) },
    hero: {
      ...d.hero,
      ...(s.hero ?? {}),
      images: s.hero?.images?.filter(Boolean).length ? s.hero.images.filter(Boolean) : d.hero.images,
    },
    promo: { ...d.promo, ...(s.promo ?? {}) },
    story: { ...d.story, ...(s.story ?? {}) },
  };
}
