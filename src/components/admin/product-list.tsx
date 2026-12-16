"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { setProductStatus } from "@/app/admin/actions";
import { formatNaira } from "@/lib/format";
import { isInStock } from "@/lib/product-utils";
import type { Category, Product, ProductStatus } from "@/lib/types";
import { StatusPill } from "./ui";

const FILTERS = [
  { k: "all", label: "All" },
  { k: "active", label: "Active" },
  { k: "draft", label: "Drafts" },
  { k: "archived", label: "Archived" },
  { k: "featured", label: "Featured" },
  { k: "new", label: "New" },
  { k: "oos", label: "Out of stock" },
];

export function ProductList({ products, categories }: { products: Product[]; categories: Category[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const initial = params.get("status") ?? params.get("flag") ?? "all";
  const [filter, setFilter] = useState(initial);
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const list = useMemo(() => {
    let l = products;
    if (["active", "draft", "archived"].includes(filter)) l = l.filter((p) => p.status === filter);
    if (filter === "featured") l = l.filter((p) => p.isFeatured);
    if (filter === "new") l = l.filter((p) => p.isNewArrival);
    if (filter === "oos") l = l.filter((p) => p.trackStock && !isInStock(p));
    const t = q.trim().toLowerCase();
    if (t) l = l.filter((p) => p.name.toLowerCase().includes(t) || p.slug.includes(t));
    return l;
  }, [products, filter, q]);

  const changeStatus = (id: string, status: ProductStatus) =>
    start(async () => {
      const r = await setProductStatus(id, status);
      if (!r.ok) setError(r.error);
      router.refresh();
    });

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-5xl">Pro<span className="text-cobalt">ducts</span></h1>
        <Link href="/admin/products/new" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-cobalt px-4 text-[12px] font-bold uppercase tracking-wider text-white"><Plus size={16} /> New</Link>
      </div>
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-steel" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="h-11 w-full rounded-full bg-white pl-10 pr-4 text-[14px] outline-none ring-1 ring-line focus:ring-cobalt" />
      </div>
      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4">
        {FILTERS.map((f) => (
          <button key={f.k} onClick={() => setFilter(f.k)} className={`shrink-0 rounded-full px-3.5 py-2 text-[12.5px] font-semibold ${filter === f.k ? "bg-ink text-white" : "bg-white ring-1 ring-line"}`}>{f.label}</button>
        ))}
      </div>
      {error && <p role="alert" className="text-[13px] text-cobalt">{error}</p>}
      <p className="text-[12px] text-steel">{list.length} shown</p>
      <ul className={`space-y-2 ${pending ? "opacity-60" : ""}`}>
        {list.map((p) => (
          <li key={p.id} className="flex gap-3 rounded-[18px] bg-white p-2.5 ring-1 ring-line">
            <Link href={`/admin/products/${p.id}`} className="shrink-0">
              {p.images[0] ? <img src={p.images[0]} alt="" className="size-20 rounded-xl object-cover" /> : <div className="grid size-20 place-items-center rounded-xl bg-mist text-[11px] text-steel">No image</div>}
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/products/${p.id}`} className="block truncate text-[14px] font-bold">{p.name}</Link>
              <p className="text-[12px] text-steel">{categories.find((c) => c.id === p.categoryId)?.name ?? "Uncategorised"} · {formatNaira(p.price)}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <StatusPill status={p.status} />
                {p.isFeatured && <span className="label rounded-full bg-cobalt/10 px-2 py-0.5 text-cobalt">Featured</span>}
                {p.isNewArrival && <span className="label rounded-full bg-ink px-2 py-0.5 text-white">New</span>}
                {p.trackStock && !isInStock(p) && <span className="label rounded-full bg-red-50 px-2 py-0.5 text-red-700">Out of stock</span>}
              </div>
            </div>
            <select
              aria-label={`Status for ${p.name}`}
              value={p.status}
              onChange={(e) => changeStatus(p.id, e.target.value as ProductStatus)}
              className="h-9 self-center rounded-lg bg-mist px-2 text-[12px] font-semibold"
            >
              <option value="active">Publish</option>
              <option value="draft">Draft</option>
              <option value="archived">Archive</option>
            </select>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="rounded-2xl bg-white p-8 text-center text-[14px] text-steel ring-1 ring-line">No products here yet.</p>}
    </div>
  );
}
