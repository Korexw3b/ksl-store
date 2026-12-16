import { Suspense } from "react";
import { adminCategories, adminProducts, requireAdminPage } from "@/lib/admin";
import { AdminLoading } from "@/components/admin/loading";
import { ProductList } from "@/components/admin/product-list";

export const metadata = { title: "Products" };

async function Products() {
  const { db } = await requireAdminPage();
  const [products, categories] = await Promise.all([adminProducts(db), adminCategories(db)]);
  return <ProductList products={products} categories={categories} />;
}

export default function ProductsPage() {
  return <Suspense fallback={<AdminLoading />}><Products /></Suspense>;
}
