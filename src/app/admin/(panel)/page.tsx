import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { adminProducts, requireAdminPage } from "@/lib/admin";
import { isInStock } from "@/lib/product-utils";
import { formatNaira } from "@/lib/format";
import { AdminLoading } from "@/components/admin/loading";

export const metadata = { title: "Overview" };

async function Overview() {
  const { db, user } = await requireAdminPage();
  const products = await adminProducts(db);
  const tracked = products.filter((p) => p.trackStock && p.status === "active");
  const stats = [
    { label: "Total products", value: products.length, href: "/admin/products" },
    { label: "Active", value: products.filter((p) => p.status === "active").length, href: "/admin/products?status=active" },
    { label: "Drafts", value: products.filter((p) => p.status === "draft").length, href: "/admin/products?status=draft" },
    { label: "Featured", value: products.filter((p) => p.isFeatured && p.status === "active").length, href: "/admin/products?flag=featured" },
    { label: "New arrivals", value: products.filter((p) => p.isNewArrival && p.status === "active").length, href: "/admin/products?flag=new" },
    { label: "Out of stock", value: tracked.filter((p) => !isInStock(p)).length, href: "/admin/products?flag=oos", note: tracked.length ? undefined : "stock tracking off" },
  ];
  const recent = products.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="label text-steel">Signed in as {user.email}</p>
          <h1 className="font-display mt-1 text-5xl">Over<span className="text-cobalt">view</span></h1>
        </div>
        <Link href="/admin/products/new" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-cobalt px-4 text-[12px] font-bold uppercase tracking-wider text-white">
          <Plus size={16} /> Product
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-[20px] bg-white p-4 ring-1 ring-line transition hover:ring-cobalt">
            <p className="font-display text-4xl">{s.value}</p>
            <p className="mt-1 text-[12.5px] font-semibold text-steel">{s.label}</p>
            {s.note && <p className="text-[11px] text-steel/70">{s.note}</p>}
          </Link>
        ))}
      </div>
      <section className="rounded-[22px] bg-white p-4 ring-1 ring-line">
        <h2 className="font-display text-xl">Recently updated</h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-[14px] text-steel">No products yet. <Link className="font-bold text-cobalt" href="/admin/products/new">Add your first product →</Link></p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {recent.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/products/${p.id}`} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold">{p.name}</span>
                    <span className="text-[12px] text-steel">{formatNaira(p.price)} · {p.status} · {new Date(p.updatedAt).toLocaleDateString("en-NG")}</span>
                  </span>
                  <span className="text-[12px] font-bold text-cobalt">Edit</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-[12px] text-steel">Orders are placed and confirmed on WhatsApp, so sales figures are not tracked here.</p>
    </div>
  );
}

export default function AdminHome() {
  return <Suspense fallback={<AdminLoading />}><Overview /></Suspense>;
}
