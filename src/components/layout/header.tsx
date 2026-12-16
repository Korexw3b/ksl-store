"use client";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { useShop } from "@/store/shop";
import { useHydrated } from "@/store/hooks";
import { useCatalog } from "@/components/providers";
import { CountBadge } from "./count-badge";
import { useSearchUI } from "./search-store";

function HeaderView({ pathname }: { pathname: string }) {
  const hydrated = useHydrated();
  const { settings } = useCatalog();
  const cartCount = useShop((s) => s.cart.reduce((n, c) => n + c.quantity, 0));
  const wishCount = useShop((s) => s.wishlist.length);
  const openSearch = useSearchUI((s) => s.setOpen);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Over the black home hero the header is dark; elsewhere it is white.
  const dark = pathname === "/" && !scrolled;
  const iconBtn = "relative grid size-10 place-items-center rounded-full transition active:scale-90";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-300 ${dark ? "border-b border-transparent bg-transparent text-white" : "border-b border-line/80 bg-white/85 text-ink backdrop-blur-xl"}`}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-xl items-center justify-between pl-4 pr-2">
        <Link href="/" aria-label="KSL home" className="flex items-center">
          <Logo tone={dark ? "light" : "dark"} height={30} srcOverride={dark ? settings.logoLightUrl : settings.logoUrl} />
        </Link>
        <nav aria-label="Quick actions" className="flex items-center">
          <button className={iconBtn} aria-label="Search products" onClick={() => openSearch(true)}>
            <Search size={20} strokeWidth={1.8} />
          </button>
          <Link href="/wishlist" className={iconBtn} aria-label={`Wishlist${hydrated && wishCount ? `, ${wishCount} saved` : ""}`}>
            <Heart size={20} strokeWidth={1.8} />
            <CountBadge count={hydrated ? wishCount : 0} className="right-0.5 top-0.5" />
          </Link>
          <Link href="/cart" className={iconBtn} aria-label={`Shopping bag${hydrated && cartCount ? `, ${cartCount} items` : ""}`}>
            <ShoppingBag size={20} strokeWidth={1.8} />
            <CountBadge count={hydrated ? cartCount : 0} className="right-0.5 top-0.5" />
          </Link>
        </nav>
      </div>
    </header>
  );
}

function HeaderWithPath() {
  // Render the same markup as the server/fallback until hydrated, so a
  // statically prerendered shell never mismatches the browser's first render.
  const pathname = usePathname();
  const hydrated = useHydrated();
  return <HeaderView pathname={hydrated ? pathname : ""} />;
}

/** usePathname() must sit behind Suspense on dynamic routes; the fallback renders without an active state. */
export function Header() {
  return (
    <Suspense fallback={<HeaderView pathname="" />}>
      <HeaderWithPath />
    </Suspense>
  );
}
