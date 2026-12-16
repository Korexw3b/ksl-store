"use client";
import { useEffect } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { useCatalog } from "@/components/providers";
import { useShop } from "@/store/shop";

/**
 * When a customer is signed in, keeps their wishlist in Supabase in sync with
 * the on-device wishlist (merged on sign-in, mirrored on every change).
 */
export function WishlistSync() {
  const { source } = useCatalog();

  useEffect(() => {
    const db = getBrowserClient();
    if (!db || source !== "database") return;
    let userId: string | null = null;
    let unsubStore: (() => void) | null = null;

    const start = async (uid: string) => {
      userId = uid;
      const { data } = await db.from("wishlist_items").select("product_id").eq("user_id", uid);
      const remote = (data ?? []).map((r) => r.product_id as string);
      const local = useShop.getState().wishlist;
      const merged = Array.from(new Set([...local, ...remote]));
      const missing = merged.filter((id) => !remote.includes(id));
      if (missing.length) await db.from("wishlist_items").upsert(missing.map((product_id) => ({ user_id: uid, product_id })));
      useShop.getState().setWishlist(merged);

      unsubStore?.();
      unsubStore = useShop.subscribe((state, prev) => {
        if (!userId || state.wishlist === prev.wishlist) return;
        const added = state.wishlist.filter((id) => !prev.wishlist.includes(id));
        const removed = prev.wishlist.filter((id) => !state.wishlist.includes(id));
        if (added.length) void db.from("wishlist_items").upsert(added.map((product_id) => ({ user_id: userId!, product_id })));
        if (removed.length) void db.from("wishlist_items").delete().eq("user_id", userId).in("product_id", removed);
      });
    };

    const { data: sub } = db.auth.onAuthStateChange((event, session) => {
      const uid = session?.user.id ?? null;
      if (uid && uid !== userId) void start(uid);
      if (!uid) {
        userId = null;
        unsubStore?.();
        unsubStore = null;
      }
    });
    return () => {
      sub.subscription.unsubscribe();
      unsubStore?.();
    };
  }, [source]);

  return null;
}
