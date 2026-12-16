import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { DEFAULT_SETTINGS, mergeSettings } from "./config";
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from "./sample-data";
import { isSupabaseConfigured } from "./supabase/env";
import { mapCategory, mapProduct } from "./supabase/mappers";
import { createPublicClient } from "./supabase/public";
import type { Catalog } from "./types";

export const CATALOG_TAG = "catalog";

/**
 * Everything the storefront needs: published products, visible categories and
 * store settings. Cached and tagged so admin edits invalidate it instantly.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");

  if (!isSupabaseConfigured) {
    return {
      products: SAMPLE_PRODUCTS,
      categories: SAMPLE_CATEGORIES,
      settings: DEFAULT_SETTINGS,
      source: "sample",
    };
  }

  const db = createPublicClient();
  const [products, categories, settings] = await Promise.all([
    db.from("products").select("*").eq("status", "active").order("sort_order").order("created_at", { ascending: false }),
    db.from("categories").select("*").eq("is_visible", true).order("sort_order"),
    db.from("store_settings").select("data").eq("id", 1).maybeSingle(),
  ]);

  const error = products.error?.message || categories.error?.message || settings.error?.message;
  if (error) console.error("[catalog]", error);

  return {
    products: (products.data ?? []).map(mapProduct),
    categories: (categories.data ?? []).map(mapCategory),
    settings: mergeSettings(settings.data?.data),
    source: "database",
    ...(error ? { error: "The catalogue could not be loaded. Please try again shortly." } : {}),
  };
}
