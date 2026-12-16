/**
 * PREVIEW CATALOGUE — NOT REAL KSL INVENTORY.
 *
 * Shown only while no database is configured, so the storefront can be
 * explored end-to-end. Once Supabase is connected, products and categories
 * come exclusively from the database and nothing in this file is used.
 */
import { unsplash } from "./config";
import type { Category, Product } from "./types";

export const SAMPLE_CATEGORIES: Category[] = [
  {
    id: "cat-sneakers",
    slug: "sneakers",
    name: "Sneakers",
    description: "Everyday icons and statement pairs.",
    imageUrl: unsplash("1552346154-21d32810aba3", 900),
    sortOrder: 1,
    isVisible: true,
  },
  {
    id: "cat-wristwatches",
    slug: "wristwatches",
    name: "Wristwatches",
    description: "Considered timepieces for every wrist.",
    imageUrl: unsplash("1524592094714-0f0654e20314", 900),
    sortOrder: 2,
    isVisible: true,
  },
  {
    id: "cat-caps",
    slug: "caps",
    name: "Caps",
    description: "Clean silhouettes, finished details.",
    imageUrl: unsplash("1588850561407-ed78c282e89b", 900),
    sortOrder: 3,
    isVisible: true,
  },
  {
    id: "cat-accessories",
    slug: "accessories",
    name: "Accessories",
    description: "The finishing touches.",
    imageUrl: unsplash("1572635196237-14b3f281503f", 900),
    sortOrder: 4,
    isVisible: true,
  },
];

const sizes = (list: number[], stock: (n: number) => number | null = () => null) =>
  list.map((n) => ({ name: String(n), stock: stock(n) }));

let order = 0;
const day = (n: number) => new Date(Date.UTC(2026, 10, 1 + n)).toISOString();

function p(partial: Partial<Product> & Pick<Product, "slug" | "name" | "price" | "categoryId" | "images">): Product {
  order += 1;
  return {
    id: `sample-${partial.slug}`,
    description: "",
    specs: [],
    compareAtPrice: null,
    variantLabel: null,
    variants: [],
    trackStock: false,
    stock: null,
    isFeatured: false,
    isNewArrival: false,
    status: "active",
    badge: null,
    sortOrder: order,
    createdAt: day(order),
    updatedAt: day(order),
    ...partial,
  };
}

export const SAMPLE_PRODUCTS: Product[] = [
  p({
    slug: "velocity-runner-crimson",
    name: "Velocity Runner — Crimson",
    price: 68000,
    categoryId: "cat-sneakers",
    images: [unsplash("1542291026-7eec264c27ff"), unsplash("1460353581641-37baddab0fa2")],
    description:
      "A lightweight runner with a breathable knit upper and cushioned sole. Bold colour, clean lines — built for the days you want to be noticed.",
    specs: [
      { label: "Upper", value: "Engineered knit" },
      { label: "Sole", value: "Cushioned rubber" },
      { label: "Fit", value: "True to size" },
    ],
    variantLabel: "Size (EU)",
    variants: sizes([40, 41, 42, 43, 44, 45], (n) => (n === 45 ? 0 : 6)),
    trackStock: true,
    isFeatured: true,
    badge: "Bestseller",
  }),
  p({
    slug: "court-low-mono",
    name: "Court Low — Mono",
    price: 54000,
    compareAtPrice: 62000,
    categoryId: "cat-sneakers",
    images: [unsplash("1600185365483-26d7a4cc7519"), unsplash("1606107557195-0e29a4b5b4aa")],
    description:
      "A court-inspired low-top in crisp black and white. Minimal panelling and a padded collar make it an everyday essential.",
    specs: [
      { label: "Upper", value: "Synthetic leather" },
      { label: "Closure", value: "Lace-up" },
    ],
    variantLabel: "Size (EU)",
    variants: sizes([39, 40, 41, 42, 43, 44]),
    isFeatured: true,
    isNewArrival: true,
  }),
  p({
    slug: "cloud-white-trainer",
    name: "Cloud White Trainer",
    price: 59000,
    categoryId: "cat-sneakers",
    images: [unsplash("1606107557195-0e29a4b5b4aa"), unsplash("1600185365483-26d7a4cc7519")],
    description: "Tonal white trainer with a chunky midsole for subtle height and all-day comfort.",
    variantLabel: "Size (EU)",
    variants: sizes([38, 39, 40, 41, 42, 43, 44]),
    isNewArrival: true,
    badge: "New",
  }),
  p({
    slug: "street-pulse-multi",
    name: "Street Pulse — Multi",
    price: 72000,
    categoryId: "cat-sneakers",
    images: [unsplash("1549298916-b41d501d3772"), unsplash("1595950653106-6c9ebd614d3a")],
    description: "Colour-blocked panels and a sculpted sole unit — a statement pair for confident styling.",
    variantLabel: "Size (EU)",
    variants: sizes([40, 41, 42, 43, 44]),
    isFeatured: true,
  }),
  p({
    slug: "heritage-high-sand",
    name: "Heritage High — Sand",
    price: 81000,
    categoryId: "cat-sneakers",
    images: [unsplash("1595950653106-6c9ebd614d3a"), unsplash("1539185441755-769473a23570")],
    description: "A high-top silhouette with suede overlays in a warm sand tone.",
    variantLabel: "Size (EU)",
    variants: sizes([41, 42, 43, 44, 45]),
    isNewArrival: true,
  }),
  p({
    slug: "meridian-chronograph",
    name: "Meridian Chronograph",
    price: 145000,
    categoryId: "cat-wristwatches",
    images: [unsplash("1524592094714-0f0654e20314"), unsplash("1522312346375-d1a52e2b99b3")],
    description:
      "A chronograph with a structured dial, steel case and a strap that moves from day to evening.",
    specs: [
      { label: "Case", value: "Stainless steel, 42mm" },
      { label: "Movement", value: "Quartz chronograph" },
      { label: "Water resistance", value: "Splash resistant" },
    ],
    variantLabel: "Colour",
    variants: [
      { name: "Black / Steel", stock: 4 },
      { name: "Blue / Steel", stock: 2 },
    ],
    trackStock: true,
    isFeatured: true,
    badge: "Featured",
  }),
  p({
    slug: "atelier-minimal-white",
    name: "Atelier Minimal — White",
    price: 98000,
    compareAtPrice: 115000,
    categoryId: "cat-wristwatches",
    images: [unsplash("1523275335684-37898b6baf30"), unsplash("1547996160-81dfa63595aa")],
    description: "Clean dial, slim profile. A minimal watch that quietly completes the look.",
    specs: [
      { label: "Case", value: "38mm" },
      { label: "Strap", value: "Leather" },
    ],
    variantLabel: "Strap",
    variants: [
      { name: "White leather", stock: null },
      { name: "Black leather", stock: null },
    ],
    isNewArrival: true,
  }),
  p({
    slug: "nocturne-steel",
    name: "Nocturne Steel",
    price: 168000,
    categoryId: "cat-wristwatches",
    images: [unsplash("1622434641406-a158123450f9"), unsplash("1614164185128-e4ec99c436d7")],
    description: "A bold steel bracelet watch with a deep dial and confident proportions.",
    trackStock: true,
    stock: 3,
    isFeatured: true,
  }),
  p({
    slug: "classic-leather-tan",
    name: "Classic Leather — Tan",
    price: 87000,
    categoryId: "cat-wristwatches",
    images: [unsplash("1547996160-81dfa63595aa"), unsplash("1522312346375-d1a52e2b99b3")],
    description: "Timeless round case on a tan leather strap.",
    trackStock: true,
    stock: 0,
  }),
  p({
    slug: "signature-cap-black",
    name: "Signature Cap — Black",
    price: 18000,
    categoryId: "cat-caps",
    images: [unsplash("1588850561407-ed78c282e89b"), unsplash("1521369909029-2afed882baee")],
    description: "Six-panel cap with a curved brim and adjustable back strap.",
    specs: [{ label: "Fit", value: "Adjustable" }],
    isNewArrival: true,
    isFeatured: true,
  }),
  p({
    slug: "washed-dad-cap",
    name: "Washed Dad Cap",
    price: 15500,
    categoryId: "cat-caps",
    images: [unsplash("1521369909029-2afed882baee"), unsplash("1575428652377-a2d80e2277fc")],
    description: "Soft, unstructured cotton cap with a washed finish.",
    variantLabel: "Colour",
    variants: [
      { name: "Stone", stock: null },
      { name: "Navy", stock: null },
      { name: "Black", stock: null },
    ],
  }),
  p({
    slug: "aviator-shades",
    name: "Aviator Shades",
    price: 24000,
    categoryId: "cat-accessories",
    images: [unsplash("1572635196237-14b3f281503f"), unsplash("1511499767150-a48a237f0083")],
    description: "Classic aviator frame with tinted lenses.",
    isNewArrival: true,
  }),
  p({
    slug: "everyday-leather-wallet",
    name: "Everyday Leather Wallet",
    price: 21000,
    categoryId: "cat-accessories",
    images: [unsplash("1627123424574-724758594e93")],
    description: "Slim bifold wallet with card slots and a note compartment.",
  }),
  p({
    slug: "city-backpack",
    name: "City Backpack",
    price: 46000,
    categoryId: "cat-accessories",
    images: [unsplash("1553062407-98eeb64c6a62")],
    description: "A structured daily backpack with a padded laptop sleeve.",
    isFeatured: true,
  }),
];
