"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  /** price when added — the cart always re-prices against the live catalogue */
  price: number;
  variant: string | null;
  variantLabel: string | null;
  quantity: number;
  addedAt: number;
}

export interface OrderRequest {
  reference: string;
  createdAt: number;
  customerName: string;
  itemCount: number;
  subtotal: number;
  lines: { name: string; variant: string | null; quantity: number }[];
}

interface ShopState {
  cart: CartItem[];
  wishlist: string[];
  orderRequests: OrderRequest[];
  customerName: string;
  addToCart: (item: Omit<CartItem, "key" | "addedAt" | "quantity">, quantity: number, max: number) => number;
  setQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => boolean;
  setWishlist: (ids: string[]) => void;
  removeFromWishlist: (productId: string) => void;
  recordOrderRequest: (o: OrderRequest) => void;
  setCustomerName: (name: string) => void;
}

export const cartKey = (productId: string, variant: string | null) => `${productId}::${variant ?? ""}`;

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      orderRequests: [],
      customerName: "",
      addToCart: (item, quantity, max) => {
        const key = cartKey(item.productId, item.variant);
        const existing = get().cart.find((c) => c.key === key);
        const current = existing?.quantity ?? 0;
        const next = Math.max(0, Math.min(current + quantity, max, 99));
        const added = next - current;
        if (added <= 0) return 0;
        set((s) => ({
          cart: existing
            ? s.cart.map((c) => (c.key === key ? { ...c, ...item, quantity: next } : c))
            : [...s.cart, { ...item, key, quantity: next, addedAt: Date.now() }],
        }));
        return added;
      },
      setQuantity: (key, quantity) =>
        set((s) => ({
          cart: s.cart
            .map((c) => (c.key === key ? { ...c, quantity: Math.max(0, Math.min(99, Math.floor(quantity))) } : c))
            .filter((c) => c.quantity > 0),
        })),
      removeFromCart: (key) => set((s) => ({ cart: s.cart.filter((c) => c.key !== key) })),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (id) => {
        const has = get().wishlist.includes(id);
        set((s) => ({ wishlist: has ? s.wishlist.filter((x) => x !== id) : [id, ...s.wishlist] }));
        return !has;
      },
      setWishlist: (ids) => set({ wishlist: Array.from(new Set(ids)) }),
      removeFromWishlist: (id) => set((s) => ({ wishlist: s.wishlist.filter((x) => x !== id) })),
      recordOrderRequest: (o) => set((s) => ({ orderRequests: [o, ...s.orderRequests].slice(0, 20) })),
      setCustomerName: (customerName) => set({ customerName }),
    }),
    {
      name: "ksl-shop",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Rehydrated from <Providers> after mount so server and client HTML match.
      skipHydration: true,
    },
  ),
);

/* ---------- toasts (not persisted) ---------- */
export interface Toast {
  id: number;
  title: string;
  description?: string;
  image?: string | null;
  action?: { label: string; href: string };
}

interface ToastState {
  toasts: Toast[];
  push: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
}

let toastId = 0;
export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (t) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-1), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3200);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));
