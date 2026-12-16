"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Plus, Trash2, X } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteProduct, saveProduct, type ProductInput } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { Field, Input, Textarea, inputClass } from "@/components/ui/field";
import { Card, SaveBar, Toggle } from "./ui";
import { ImageListEditor } from "./image-uploader";

const PRESETS = [
  { label: "Shoe sizes (EU)", variantLabel: "Size (EU)", names: ["39", "40", "41", "42", "43", "44", "45"] },
  { label: "Clothing sizes", variantLabel: "Size", names: ["S", "M", "L", "XL"] },
  { label: "Colours", variantLabel: "Colour", names: [] as string[] },
];

const empty: ProductInput = {
  slug: "",
  name: "",
  description: "",
  specs: [],
  price: 0,
  compareAtPrice: null,
  categoryId: null,
  images: [],
  variantLabel: null,
  variants: [],
  trackStock: false,
  stock: null,
  isFeatured: false,
  isNewArrival: true,
  status: "draft",
  badge: null,
  sortOrder: 0,
};

export function ProductForm({ product, categories }: { product: Product | null; categories: Category[] }) {
  const router = useRouter();
  const [p, setP] = useState<ProductInput>(product ?? empty);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploading, setUploading] = useState(0);
  const trackUpload = (b: boolean) => setUploading((n) => Math.max(0, n + (b ? 1 : -1)));
  const set = (patch: Partial<ProductInput>) => {
    setP((cur) => ({ ...cur, ...patch }));
    setMsg(null);
  };
  const hasVariants = p.variantLabel != null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) return;
    setErr(null);
    start(async () => {
      const r = await saveProduct(p, product?.id ?? null);
      if (!r.ok) return setErr(r.error);
      setMsg(p.status === "active" ? "Saved and live on the store." : "Saved.");
      if (!product && r.data) router.replace(`/admin/products/${r.data.id}`);
      else router.refresh();
    });
  };

  const remove = () =>
    start(async () => {
      if (!product) return;
      const r = await deleteProduct(product.id);
      if (!r.ok) return setErr(r.error);
      router.replace("/admin/products");
      router.refresh();
    });

  const numberValue = (v: number | null) => (v == null ? "" : String(v));
  const parseNum = (s: string) => (s.trim() === "" ? null : Number(s.replace(/\D/g, "")));

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/admin/products" className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-line" aria-label="Back to products"><ChevronLeft size={18} /></Link>
        <h1 className="font-display truncate text-4xl">{product ? "Edit product" : <>New <span className="text-cobalt">product</span></>}</h1>
      </div>

      <Card title="Basics">
        <Field label="Name">
          <Input value={p.name} required maxLength={120} onChange={(e) => set({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
        </Field>
        <Field label="URL slug" hint={`Page address: /product/${p.slug || "…"}`}>
          <Input value={p.slug} onChange={(e) => { setSlugTouched(true); set({ slug: slugify(e.target.value) }); }} />
        </Field>
        <Field label="Category">
          <select className={inputClass} value={p.categoryId ?? ""} onChange={(e) => set({ categoryId: e.target.value || null })}>
            <option value="">Uncategorised</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}{c.isVisible ? "" : " (hidden)"}</option>)}
          </select>
        </Field>
        <Field label="Description"><Textarea value={p.description} maxLength={5000} onChange={(e) => set({ description: e.target.value })} /></Field>
      </Card>

      <Card title="Images" description="The first image is the main product photo. JPG, PNG, WebP or AVIF up to 8 MB.">
        <ImageListEditor onBusyChange={trackUpload} value={p.images} onChange={(images) => set({ images })} folder="products" label="Product photos" />
      </Card>

      <Card title="Pricing">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Price (₦)"><Input inputMode="numeric" value={numberValue(p.price)} onChange={(e) => set({ price: parseNum(e.target.value) ?? 0 })} required /></Field>
          <Field label="Previous price (₦)" hint="Optional — shows as a sale"><Input inputMode="numeric" value={numberValue(p.compareAtPrice)} onChange={(e) => set({ compareAtPrice: parseNum(e.target.value) })} /></Field>
        </div>
        <Field label="Badge" hint="Optional short label, e.g. Bestseller, Limited"><Input value={p.badge ?? ""} maxLength={24} onChange={(e) => set({ badge: e.target.value || null })} /></Field>
      </Card>

      <Card title="Options & stock" description="Sneakers usually need sizes, watches colours or straps. Leave options off for one-size products.">
        <Toggle label="This product has options" hint="Customers must choose one before adding to bag" checked={hasVariants} onChange={(on) => set(on ? { variantLabel: "Size (EU)", variants: p.variants } : { variantLabel: null })} />
        {hasVariants && (
          <>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((pr) => (
                <button key={pr.label} type="button" className="rounded-full bg-mist px-3 py-1.5 text-[12px] font-semibold" onClick={() => set({ variantLabel: pr.variantLabel, variants: pr.names.length ? pr.names.map((name) => ({ name, stock: null })) : p.variants })}>
                  {pr.label}
                </button>
              ))}
            </div>
            <Field label="Option label" hint="Shown to customers, e.g. Size (EU), Colour, Strap"><Input value={p.variantLabel ?? ""} maxLength={40} onChange={(e) => set({ variantLabel: e.target.value })} /></Field>
            <div className="space-y-2">
              {p.variants.map((v, i) => (
                <div key={i} className="flex gap-2">
                  <Input aria-label="Option name" placeholder="e.g. 42 or Black" value={v.name} maxLength={40} onChange={(e) => set({ variants: p.variants.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                  {p.trackStock && (
                    <Input aria-label={`Stock for ${v.name}`} placeholder="Stock" inputMode="numeric" className="!w-24" value={numberValue(v.stock)} onChange={(e) => set({ variants: p.variants.map((x, j) => (j === i ? { ...x, stock: parseNum(e.target.value) } : x)) })} />
                  )}
                  <button type="button" onClick={() => set({ variants: p.variants.filter((_, j) => j !== i) })} className="grid size-12 shrink-0 place-items-center rounded-xl bg-mist" aria-label="Remove option"><X size={16} /></button>
                </div>
              ))}
              <button type="button" onClick={() => set({ variants: [...p.variants, { name: "", stock: null }] })} className="inline-flex items-center gap-1 text-[13px] font-bold text-cobalt"><Plus size={15} /> Add option</button>
            </div>
          </>
        )}
        <Toggle label="Track stock" hint="Prevents customers adding more than you have" checked={p.trackStock} onChange={(trackStock) => set({ trackStock })} />
        {p.trackStock && !hasVariants && (
          <Field label="Units in stock"><Input inputMode="numeric" value={numberValue(p.stock)} onChange={(e) => set({ stock: parseNum(e.target.value) })} /></Field>
        )}
        {p.trackStock && hasVariants && <p className="text-[12px] text-steel">Enter stock per option above. Leave blank for unlimited.</p>}
      </Card>

      <Card title="Specifications" description="Optional details such as material, case size or fit.">
        {p.specs.map((s, i) => (
          <div key={i} className="flex gap-2">
            <Input aria-label="Specification label" placeholder="Label" value={s.label} onChange={(e) => set({ specs: p.specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
            <Input aria-label="Specification value" placeholder="Value" value={s.value} onChange={(e) => set({ specs: p.specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
            <button type="button" onClick={() => set({ specs: p.specs.filter((_, j) => j !== i) })} className="grid size-12 shrink-0 place-items-center rounded-xl bg-mist" aria-label="Remove specification"><X size={16} /></button>
          </div>
        ))}
        <button type="button" onClick={() => set({ specs: [...p.specs, { label: "", value: "" }] })} className="inline-flex items-center gap-1 text-[13px] font-bold text-cobalt"><Plus size={15} /> Add specification</button>
      </Card>

      <Card title="Visibility">
        <Field label="Status">
          <select className={inputClass} value={p.status} onChange={(e) => set({ status: e.target.value as ProductInput["status"] })}>
            <option value="active">Active — visible in the store</option>
            <option value="draft">Draft — hidden</option>
            <option value="archived">Archived — hidden</option>
          </select>
        </Field>
        <Toggle label="Featured" hint="Shown in the homepage Spotlight carousel" checked={p.isFeatured} onChange={(isFeatured) => set({ isFeatured })} />
        <Toggle label="New arrival" hint="Shown in the homepage New Arrivals section" checked={p.isNewArrival} onChange={(isNewArrival) => set({ isNewArrival })} />
        <Field label="Sort order" hint="Lower numbers appear first in Featured sorting"><Input inputMode="numeric" value={String(p.sortOrder)} onChange={(e) => set({ sortOrder: Number(e.target.value.replace(/[^\d-]/g, "")) || 0 })} /></Field>
      </Card>

      {product && (
        <Card title="Danger zone">
          {confirmDelete ? (
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span>Permanently delete this product?</span>
              <button type="button" onClick={remove} className="rounded-full bg-red-600 px-3 py-2 font-bold text-white">Delete</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-full bg-mist px-3 py-2 font-bold">Cancel</button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-red-600"><Trash2 size={15} /> Delete product</button>
          )}
          <p className="text-[12px] text-steel">Tip: set status to Archived to hide a product without losing it.</p>
        </Card>
      )}

      <SaveBar busy={busy} uploading={uploading} message={msg} error={err} label={product ? "Save product" : "Create product"} />
    </form>
  );
}
