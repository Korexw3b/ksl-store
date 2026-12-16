import { Suspense } from "react";
import { adminCategories, adminProducts, requireAdminPage } from "@/lib/admin";
import { AdminLoading } from "@/components/admin/loading";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata = { title: "Categories" };

async function Categories() {
  const { db } = await requireAdminPage();
  const [categories, products] = await Promise.all([adminCategories(db), adminProducts(db)]);
  const counts: Record<string, number> = {};
  for (const p of products) if (p.categoryId) counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1;
  return <CategoryManager categories={categories} counts={counts} />;
}

export default function CategoriesPage() {
  return <Suspense fallback={<AdminLoading />}><Categories /></Suspense>;
}
