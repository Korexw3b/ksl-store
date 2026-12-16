import { Hero } from "@/components/home/hero";
import { CategoryGrid } from "@/components/home/category-grid";
import { Featured } from "@/components/home/featured";
import { NewArrivals } from "@/components/home/new-arrivals";
import { Editorial } from "@/components/home/editorial";
import { Promo } from "@/components/home/promo";
import { BrandExperience } from "@/components/home/brand-experience";
import { Announcement, PreviewNotice } from "@/components/layout/announcement";

export default function HomePage() {
  return (
    <div className="pb-20">
      <Hero />
      <Announcement />
      <div className="mx-auto max-w-xl px-4 pt-4 empty:hidden">
        <PreviewNotice />
      </div>
      <CategoryGrid />
      <Featured />
      <NewArrivals />
      <Promo />
      <Editorial />
      <BrandExperience />
    </div>
  );
}
