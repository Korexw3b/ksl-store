import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalog";
import { ProductView } from "@/components/product/product-view";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  // At least one entry is required for build-time validation; unknown slugs 404.
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "__none" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await getCatalog();
  const p = products.find((x) => x.slug === slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.description.slice(0, 155) || `${p.name} — available at KSL.`,
    openGraph: { title: p.name, images: p.images[0] ? [{ url: p.images[0] }] : undefined },
  };
}

async function ProductDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products } = await getCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  return <ProductView product={product} />;
}

function ProductSkeleton() {
  return (
    <div className="pb-nav">
      <div className="skeleton aspect-[4/5] w-full" />
      <div className="mx-auto max-w-xl space-y-4 px-5 pt-6">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton h-12 w-3/4 rounded-xl" />
        <div className="skeleton h-7 w-28 rounded" />
        <div className="skeleton h-12 rounded-full" />
      </div>
    </div>
  );
}

export default function ProductPage(props: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={props.params} />
    </Suspense>
  );
}
