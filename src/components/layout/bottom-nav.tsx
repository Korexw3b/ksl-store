"use client";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Heart, Home, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { useShop } from "@/store/shop";
import { useHydrated } from "@/store/hooks";
import { CountBadge } from "./count-badge";

const items = [
  { href: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
  { href: "/shop", label: "Shop", icon: LayoutGrid, match: (p: string) => p.startsWith("/shop") || p.startsWith("/product") },
  { href: "/wishlist", label: "Wishlist", icon: Heart, match: (p: string) => p.startsWith("/wishlist") },
  { href: "/cart", label: "Cart", icon: ShoppingBag, match: (p: string) => p.startsWith("/cart") },
  { href: "/account", label: "Account", icon: User, match: (p: string) => p.startsWith("/account") },
] as const;

function BottomNavView({ pathname }: { pathname: string }) {
  const hydrated = useHydrated();
  const cartCount = useShop((s) => s.cart.reduce((n, c) => n + c.quantity, 0));
  const wishCount = useShop((s) => s.wishlist.length);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-50 px-3"
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 8px)" }}
    >
      <ul className="mx-auto flex h-[var(--nav-h)] max-w-md items-stretch justify-between rounded-[22px] bg-ink/95 px-1.5 text-white shadow-[0_18px_40px_-12px_rgba(8,8,8,.55)] ring-1 ring-white/10 backdrop-blur-xl">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          const count = !hydrated ? 0 : href === "/cart" ? cartCount : href === "/wishlist" ? wishCount : 0;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={count ? `${label}, ${count}` : label}
                className={`relative flex h-full flex-col items-center justify-center gap-1 transition-colors ${active ? "text-white" : "text-white/50 hover:text-white/80"}`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-1.5 inset-y-1.5 rounded-2xl bg-cobalt"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">
                  <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
                  <CountBadge count={count} inverted={active} className="-right-2.5 -top-1.5" />
                </span>
                <span className="relative text-[10px] font-semibold tracking-wide">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function BottomNavWithPath() {
  // Render the same markup as the server/fallback until hydrated, so a
  // statically prerendered shell never mismatches the browser's first render.
  const pathname = usePathname();
  const hydrated = useHydrated();
  return <BottomNavView pathname={hydrated ? pathname : ""} />;
}

/** usePathname() must sit behind Suspense on dynamic routes; the fallback renders without an active state. */
export function BottomNav() {
  return (
    <Suspense fallback={<BottomNavView pathname="" />}>
      <BottomNavWithPath />
    </Suspense>
  );
}
