import { notFound } from "next/navigation";
import { Suspense } from "react";
import { adminCategories, requireAdminPage } from "@/lib/admin";
import { mapProduct } from "@/lib/supabase/mappers";
import { AdminLoading } from "@/components/admin/loading";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Edit product" };

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireAdminPage();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data }, categories] = await Promise.all([db.from("products").select("*").eq("id", id).maybeSingle(), adminCategories(db)]);
  if (!data) notFound();
  return <ProductForm product={mapProduct(data)} categories={categories} />;
}

export default function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  return <Suspense fallback={<AdminLoading />}><EditProduct params={props.params} /></Suspense>;
}
