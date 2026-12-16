export type ProductStatus = "draft" | "active" | "archived";

export interface ProductVariant {
  /** e.g. "42", "Black / Steel", "One size" */
  name: string;
  /** Units in stock for this variant. null = not tracked. */
  stock: number | null;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  specs: ProductSpec[];
  /** Whole naira */
  price: number;
  /** Whole naira, previous price shown struck through */
  compareAtPrice: number | null;
  categoryId: string | null;
  images: string[];
  /** Label for the option selector, e.g. "Size" or "Colour". null = no variants */
  variantLabel: string | null;
  variants: ProductVariant[];
  trackStock: boolean;
  /** Stock for products without variants (only used when trackStock) */
  stock: number | null;
  isFeatured: boolean;
  isNewArrival: boolean;
  status: ProductStatus;
  badge: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  isVisible: boolean;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  /** null = use bundled logo */
  logoUrl: string | null;
  logoLightUrl: string | null;
  whatsappBusiness: string;
  whatsappRegular: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socials: {
    instagram: string;
    tiktok: string;
    x: string;
    facebook: string;
    youtube: string;
  };
  /** Whole naira; null = not configured, confirmed via WhatsApp */
  deliveryFee: number | null;
  announcement: { enabled: boolean; text: string; link: string };
  hero: {
    eyebrow: string;
    /** One line per row. Wrap words in *asterisks* to highlight in blue. */
    headline: string;
    body: string;
    ctaLabel: string;
    ctaLink: string;
    secondaryLabel: string;
    secondaryLink: string;
    images: string[];
  };
  promo: {
    enabled: boolean;
    eyebrow: string;
    headline: string;
    body: string;
    imageUrl: string;
    ctaLabel: string;
    ctaLink: string;
    startsAt: string | null;
    endsAt: string | null;
  };
  story: {
    heading: string;
    body: string;
    imageUrl: string;
    secondaryImageUrl: string;
  };
  updatedAt: string | null;
}

export interface Catalog {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  /** "sample" when no database is configured */
  source: "database" | "sample";
  /** Set when the database is configured but could not be read */
  error?: string;
}
