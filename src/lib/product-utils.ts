import type { Category, Product } from "./types";

export const hasVariants = (p: Product) => Boolean(p.variantLabel && p.variants.length > 0);

/** Available units for a product/variant, or Infinity when stock isn't tracked. */
export function availableStock(p: Product, variant: string | null): number {
  if (!p.trackStock) return Infinity;
  if (hasVariants(p)) {
    if (variant == null) {
      return p.variants.reduce((sum, v) => sum + (v.stock == null ? Infinity : Math.max(0, v.stock)), 0);
    }
    const v = p.variants.find((x) => x.name === variant);
    if (!v) return 0;
    return v.stock == null ? Infinity : Math.max(0, v.stock);
  }
  return p.stock == null ? Infinity : Math.max(0, p.stock);
}

export const isInStock = (p: Product) => availableStock(p, null) > 0;

export function isOnSale(p: Product) {
  return p.compareAtPrice != null && p.compareAtPrice > p.price;
}

export function categoryOf(p: Product, categories: Category[]) {
  return categories.find((c) => c.id === p.categoryId) ?? null;
}

/** Newest first: products flagged as new arrivals, then by creation date. */
export function newArrivals(products: Product[], limit = 6) {
  const flagged = products.filter((p) => p.isNewArrival);
  const pool = flagged.length ? flagged : products;
  return [...pool].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

export function featured(products: Product[], limit = 8) {
  const list = products.filter((p) => p.isFeatured);
  return (list.length ? list : products).slice(0, limit);
}

export function searchProducts(products: Product[], categories: Category[], query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products
    .map((p) => {
      const cat = categoryOf(p, categories)?.name.toLowerCase() ?? "";
      const name = p.name.toLowerCase();
      const desc = p.description.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (name.includes(t)) score += name.startsWith(t) ? 6 : 4;
        else if (cat.includes(t)) score += 3;
        else if (desc.includes(t) || p.variants.some((v) => v.name.toLowerCase() === t)) score += 1;
        else return { p, score: 0 };
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}
