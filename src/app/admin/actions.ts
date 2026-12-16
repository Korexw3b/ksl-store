"use server";
import { updateTag } from "next/cache";
import { AdminAuthError, assertAdmin } from "@/lib/admin";
import { CATALOG_TAG } from "@/lib/catalog";
import { mergeSettings } from "@/lib/config";
import { slugify, toWhatsAppNumber } from "@/lib/format";
import { productToRow } from "@/lib/supabase/mappers";
import type { Product, ProductStatus, StoreSettings } from "@/lib/types";

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

function fail(e: unknown): { ok: false; error: string } {
  if (e instanceof AdminAuthError) return { ok: false, error: e.message };
  const msg = e instanceof Error ? e.message : String(e);
  if (/duplicate key.*slug/i.test(msg)) return { ok: false, error: "That URL slug is already used. Choose a different one." };
  console.error("[admin action]", msg);
  return { ok: false, error: msg || "Something went wrong." };
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? Math.round(n) : NaN;
};
const url = (v: unknown) => {
  const s = str(v, 1000);
  return s && (/^https:\/\//.test(s) || s.startsWith("/")) ? s : "";
};

export type ProductInput = Omit<Product, "id" | "createdAt" | "updatedAt">;

export async function saveProduct(input: ProductInput, id: string | null): Promise<ActionResult<{ id: string }>> {
  try {
    const { db } = await assertAdmin();
    const name = str(input.name, 120);
    if (!name) return { ok: false, error: "Product name is required." };
    const price = int(input.price);
    if (!Number.isFinite(price) || price < 0) return { ok: false, error: "Enter a valid price." };
    const compare = input.compareAtPrice == null || (input.compareAtPrice as unknown) === "" ? null : int(input.compareAtPrice);
    if (compare != null && (!Number.isFinite(compare) || compare < 0)) return { ok: false, error: "Enter a valid previous price." };
    const variantLabel = str(input.variantLabel, 40) || null;
    const variants = (Array.isArray(input.variants) ? input.variants : [])
      .map((v) => ({ name: str(v.name, 40), stock: v.stock == null || (v.stock as unknown) === "" ? null : Math.max(0, int(v.stock) || 0) }))
      .filter((v) => v.name);
    if (variantLabel && variants.length === 0) return { ok: false, error: "Add at least one option, or clear the option label." };
    if (new Set(variants.map((v) => v.name.toLowerCase())).size !== variants.length) return { ok: false, error: "Option names must be unique." };
    const status: ProductStatus = (["draft", "active", "archived"] as const).includes(input.status) ? input.status : "draft";

    const row = productToRow({
      ...input,
      name,
      slug: slugify(input.slug || name),
      description: str(input.description, 5000),
      specs: (input.specs ?? []).map((s) => ({ label: str(s.label, 60), value: str(s.value, 200) })).filter((s) => s.label && s.value),
      price,
      compareAtPrice: compare,
      categoryId: input.categoryId || null,
      images: (input.images ?? []).map(url).filter(Boolean).slice(0, 12),
      variantLabel,
      variants: variantLabel ? variants : [],
      trackStock: Boolean(input.trackStock),
      stock: input.stock == null || (input.stock as unknown) === "" ? null : Math.max(0, int(input.stock) || 0),
      isFeatured: Boolean(input.isFeatured),
      isNewArrival: Boolean(input.isNewArrival),
      status,
      badge: str(input.badge, 24) || null,
      sortOrder: int(input.sortOrder) || 0,
    });
    if (!row.slug) return { ok: false, error: "Enter a URL slug." };

    const q = id ? db.from("products").update(row).eq("id", id).select("id").single() : db.from("products").insert(row).select("id").single();
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    updateTag(CATALOG_TAG);
    return { ok: true, data: { id: data.id } };
  } catch (e) {
    return fail(e);
  }
}

export async function setProductStatus(id: string, status: ProductStatus): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin();
    if (!["draft", "active", "archived"].includes(status)) return { ok: false, error: "Invalid status." };
    const { error } = await db.from("products").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(CATALOG_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin();
    const { error } = await db.from("products").delete().eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(CATALOG_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  isVisible: boolean;
}

export async function saveCategory(input: CategoryInput, id: string | null): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin();
    const name = str(input.name, 60);
    if (!name) return { ok: false, error: "Category name is required." };
    const row = {
      name,
      slug: slugify(input.slug || name),
      description: str(input.description, 300),
      image_url: url(input.imageUrl) || null,
      is_visible: Boolean(input.isVisible),
    };
    if (id) {
      const { error } = await db.from("categories").update(row).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { data: last } = await db.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
      const { error } = await db.from("categories").insert({ ...row, sort_order: (last?.sort_order ?? 0) + 1 });
      if (error) throw new Error(error.message);
    }
    updateTag(CATALOG_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin();
    const { error } = await db.from("categories").delete().eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(CATALOG_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Persist a new category order (array of ids, first = top). */
export async function reorderCategories(ids: string[]): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin();
    const results = await Promise.all(ids.map((id, i) => db.from("categories").update({ sort_order: i + 1 }).eq("id", id)));
    const err = results.find((r) => r.error)?.error;
    if (err) throw new Error(err.message);
    updateTag(CATALOG_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function saveSettings(patch: Partial<StoreSettings>): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin();
    const { data: current } = await db.from("store_settings").select("data").eq("id", 1).maybeSingle();
    const merged = mergeSettings({ ...(current?.data ?? {}), ...patch });
    merged.whatsappBusiness = toWhatsAppNumber(merged.whatsappBusiness);
    merged.whatsappRegular = toWhatsAppNumber(merged.whatsappRegular);
    if (!/^234\d{10}$/.test(merged.whatsappBusiness)) return { ok: false, error: "Enter a valid Nigerian WhatsApp Business number, e.g. 07057369433." };
    if (merged.whatsappRegular && !/^234\d{10}$/.test(merged.whatsappRegular)) return { ok: false, error: "Enter a valid regular WhatsApp number." };
    if (merged.deliveryFee != null && (!Number.isFinite(merged.deliveryFee) || merged.deliveryFee < 0)) merged.deliveryFee = null;
    merged.hero.images = merged.hero.images.map(url).filter(Boolean).slice(0, 6);
    for (const k of Object.keys(merged.socials) as (keyof StoreSettings["socials"])[]) merged.socials[k] = url(merged.socials[k]);
    merged.updatedAt = new Date().toISOString();
    const { error } = await db.from("store_settings").update({ data: merged }).eq("id", 1);
    if (error) throw new Error(error.message);
    updateTag(CATALOG_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
