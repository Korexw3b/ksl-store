import type { Category, Product, ProductSpec, ProductVariant } from "../types";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function mapProduct(r: any): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description ?? "",
    specs: Array.isArray(r.specs) ? (r.specs as ProductSpec[]) : [],
    price: Number(r.price) || 0,
    compareAtPrice: r.compare_at_price == null ? null : Number(r.compare_at_price),
    categoryId: r.category_id ?? null,
    images: Array.isArray(r.images) ? r.images.filter(Boolean) : [],
    variantLabel: r.variant_label || null,
    variants: Array.isArray(r.variants) ? (r.variants as ProductVariant[]) : [],
    trackStock: Boolean(r.track_stock),
    stock: r.stock == null ? null : Number(r.stock),
    isFeatured: Boolean(r.is_featured),
    isNewArrival: Boolean(r.is_new_arrival),
    status: r.status,
    badge: r.badge || null,
    sortOrder: Number(r.sort_order) || 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function mapCategory(r: any): Category {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description ?? "",
    imageUrl: r.image_url || null,
    sortOrder: Number(r.sort_order) || 0,
    isVisible: Boolean(r.is_visible),
  };
}

export function productToRow(p: Omit<Product, "id" | "createdAt" | "updatedAt">) {
  return {
    slug: p.slug,
    name: p.name,
    description: p.description,
    specs: p.specs,
    price: p.price,
    compare_at_price: p.compareAtPrice,
    category_id: p.categoryId,
    images: p.images,
    variant_label: p.variantLabel,
    variants: p.variants,
    track_stock: p.trackStock,
    stock: p.stock,
    is_featured: p.isFeatured,
    is_new_arrival: p.isNewArrival,
    status: p.status,
    badge: p.badge,
    sort_order: p.sortOrder,
  };
}
