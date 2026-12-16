import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";
import { mapCategory, mapProduct } from "./supabase/mappers";
import { mergeSettings } from "./config";

export class AdminAuthError extends Error {}

/** Verifies the signed-in user is listed in public.admins. Throws for server actions. */
export async function assertAdmin() {
  if (!isSupabaseConfigured) throw new AdminAuthError("Database is not configured.");
  const db = await createSessionClient();
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) throw new AdminAuthError("Please sign in again.");
  const { data: isAdmin } = await db.rpc("is_admin");
  if (!isAdmin) throw new AdminAuthError("This account does not have admin access.");
  return { db, user: data.user };
}

/** For admin pages: redirects to the login page when not an admin. */
export async function requireAdminPage() {
  if (!isSupabaseConfigured) redirect("/admin/setup");
  const db = await createSessionClient();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin } = await db.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?denied=1");
  return { db, user: data.user };
}

type Db = Awaited<ReturnType<typeof createSessionClient>>;

export async function adminProducts(db: Db) {
  const { data, error } = await db.from("products").select("*").order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapProduct);
}

export async function adminCategories(db: Db) {
  const { data, error } = await db.from("categories").select("*").order("sort_order").order("name");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapCategory);
}

export async function adminSettings(db: Db) {
  const { data, error } = await db.from("store_settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw new Error(error.message);
  return mergeSettings(data?.data);
}
