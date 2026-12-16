import { Suspense } from "react";
import { adminCategories, requireAdminPage } from "@/lib/admin";
import { AdminLoading } from "@/components/admin/loading";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "New product" };

async function NewProduct() {
  const { db } = await requireAdminPage();
  return <ProductForm product={null} categories={await adminCategories(db)} />;
}

export default function NewProductPage() {
  return <Suspense fallback={<AdminLoading />}><NewProduct /></Suspense>;
}
