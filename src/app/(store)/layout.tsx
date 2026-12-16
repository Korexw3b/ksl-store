import { getCatalog } from "@/lib/catalog";
import { Providers } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { SearchOverlay } from "@/components/layout/search-overlay";
import { Toaster } from "@/components/layout/toaster";
import { QuickAddSheet } from "@/components/shop/quick-add-sheet";
import { Footer } from "@/components/layout/footer";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  return (
    <Providers catalog={catalog}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-cobalt focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Header />
      <main id="main" className="min-h-[70svh]">
        {children}
      </main>
      <Footer />
      <BottomNav />
      <SearchOverlay />
      <QuickAddSheet />
      <Toaster />
    </Providers>
  );
}
