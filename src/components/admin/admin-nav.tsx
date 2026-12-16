"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useHydrated } from "@/store/hooks";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/client";
import { Logo } from "@/components/ui/logo";

const tabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/settings", label: "Settings" },
];

function AdminNavView({ pathname }: { pathname: string }) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link href="/admin" className="flex items-center gap-2">
          <Logo tone="light" height={28} />
          <span className="label rounded bg-cobalt px-1.5 py-0.5">Admin</span>
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/" target="_blank" className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label="View store"><ExternalLink size={17} /></Link>
          <button
            className="grid size-10 place-items-center rounded-full hover:bg-white/10"
            aria-label="Sign out"
            onClick={async () => {
              await getBrowserClient()?.auth.signOut();
              router.replace("/admin/login");
              router.refresh();
            }}
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
      <nav className="no-scrollbar mx-auto flex max-w-3xl gap-1 overflow-x-auto px-3 pb-2" aria-label="Admin sections">
        {tabs.map((t) => {
          const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${active ? "bg-cobalt text-white" : "text-white/60 hover:text-white"}`}>
              {t.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

function AdminNavWithPath() {
  // Render the same markup as the server/fallback until hydrated, so a
  // statically prerendered shell never mismatches the browser's first render.
  const pathname = usePathname();
  const hydrated = useHydrated();
  return <AdminNavView pathname={hydrated ? pathname : ""} />;
}

/** usePathname() must sit behind Suspense on dynamic routes; the fallback renders without an active state. */
export function AdminNav() {
  return (
    <Suspense fallback={<AdminNavView pathname="" />}>
      <AdminNavWithPath />
    </Suspense>
  );
}
