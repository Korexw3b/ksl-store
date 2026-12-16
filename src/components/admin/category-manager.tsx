"use client";
/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteCategory, reorderCategories, saveCategory, type CategoryInput } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import type { Category } from "@/lib/types";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { ImageListEditor } from "./image-uploader";
import { Toggle } from "./ui";

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (!r.ok) return setError(r.error ?? "Something went wrong.");
      after?.();
      router.refresh();
    });

  const move = (i: number, d: number) => {
    const ids = categories.map((c) => c.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    run(() => reorderCategories(ids));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-5xl">Cate<span className="text-cobalt">gories</span></h1>
        <button onClick={() => setEditing("new")} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-cobalt px-4 text-[12px] font-bold uppercase tracking-wider text-white"><Plus size={16} /> New</button>
      </div>
      {error && <p role="alert" className="rounded-xl bg-cobalt/10 p-3 text-[13px] text-cobalt">{error}</p>}
      {editing === "new" && <CategoryEditor category={null} busy={pending} onCancel={() => setEditing(null)} onSave={(input) => run(() => saveCategory(input, null), () => setEditing(null))} />}
      <ul className={`space-y-2 ${pending ? "opacity-60" : ""}`}>
        {categories.map((c, i) => (
          <li key={c.id} className="rounded-[18px] bg-white p-2.5 ring-1 ring-line">
            {editing === c.id ? (
              <CategoryEditor category={c} busy={pending} onCancel={() => setEditing(null)} onSave={(input) => run(() => saveCategory(input, c.id), () => setEditing(null))} />
            ) : (
              <div className="flex items-center gap-3">
                {c.imageUrl ? <img src={c.imageUrl} alt="" className="size-16 rounded-xl object-cover" /> : <div className="grid size-16 place-items-center rounded-xl bg-mist text-[10px] text-steel">No image</div>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold">{c.name} {!c.isVisible && <span className="label ml-1 rounded bg-mist px-1.5 text-steel">Hidden</span>}</p>
                  <p className="text-[12px] text-steel">/{c.slug} · {counts[c.id] ?? 0} products</p>
                </div>
                <div className="flex flex-col">
                  <button onClick={() => move(i, -1)} disabled={pending || i === 0} className="grid size-8 place-items-center disabled:opacity-25" aria-label={`Move ${c.name} up`}><ArrowUp size={15} /></button>
                  <button onClick={() => move(i, 1)} disabled={pending || i === categories.length - 1} className="grid size-8 place-items-center disabled:opacity-25" aria-label={`Move ${c.name} down`}><ArrowDown size={15} /></button>
                </div>
                <button onClick={() => run(() => saveCategory({ ...c, isVisible: !c.isVisible }, c.id))} disabled={pending} className="grid size-9 place-items-center rounded-full bg-mist" aria-label={c.isVisible ? `Hide ${c.name}` : `Show ${c.name}`}>
                  {c.isVisible ? <Eye size={15} /> : <EyeOff size={15} />}
                </button>
                <button onClick={() => setEditing(c.id)} className="grid size-9 place-items-center rounded-full bg-mist" aria-label={`Edit ${c.name}`}><Pencil size={15} /></button>
              </div>
            )}
            {editing !== c.id && (
              confirm === c.id ? (
                <div className="mt-2 flex items-center gap-2 border-t border-line pt-2 text-[12.5px]">
                  <span className="flex-1">Delete “{c.name}”? Its products become uncategorised.</span>
                  <button onClick={() => run(() => deleteCategory(c.id), () => setConfirm(null))} className="rounded-full bg-red-600 px-3 py-1.5 font-bold text-white">Delete</button>
                  <button onClick={() => setConfirm(null)} className="rounded-full bg-mist px-3 py-1.5 font-bold">Cancel</button>
                </div>
              ) : (
                <button onClick={() => setConfirm(c.id)} className="mt-1 inline-flex items-center gap-1 px-1 text-[11.5px] font-semibold text-steel hover:text-red-600"><Trash2 size={12} /> Delete</button>
              )
            )}
          </li>
        ))}
      </ul>
      {categories.length === 0 && <p className="rounded-2xl bg-white p-8 text-center text-[14px] text-steel ring-1 ring-line">No categories yet.</p>}
    </div>
  );
}

function CategoryEditor({ category, onSave, onCancel, busy }: { category: Category | null; onSave: (c: CategoryInput) => void; onCancel: () => void; busy: boolean }) {
  const [uploading, setUploading] = useState(0);
  const trackUpload = (b: boolean) => setUploading((n) => Math.max(0, n + (b ? 1 : -1)));
  const [c, setC] = useState<CategoryInput>(
    category ? { name: category.name, slug: category.slug, description: category.description, imageUrl: category.imageUrl, isVisible: category.isVisible } : { name: "", slug: "", description: "", imageUrl: null, isVisible: true },
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!uploading) onSave(c); }} className="space-y-3 rounded-[18px] bg-white p-3 ring-1 ring-cobalt">
      <Field label="Name"><Input value={c.name} required maxLength={60} onChange={(e) => setC({ ...c, name: e.target.value, slug: category ? c.slug : slugify(e.target.value) })} /></Field>
      <Field label="URL slug" hint={`/shop?category=${c.slug || "…"}`}><Input value={c.slug} onChange={(e) => setC({ ...c, slug: slugify(e.target.value) })} /></Field>
      <Field label="Description"><Textarea value={c.description} maxLength={300} onChange={(e) => setC({ ...c, description: e.target.value })} className="!min-h-20" /></Field>
      <ImageListEditor onBusyChange={trackUpload} value={c.imageUrl ? [c.imageUrl] : []} onChange={(u) => setC({ ...c, imageUrl: u[0] ?? null })} max={1} folder="categories" label="Category image" />
      <Toggle label="Visible in store" checked={c.isVisible} onChange={(isVisible) => setC({ ...c, isVisible })} />
      <div className="flex gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="flex-1" disabled={busy || uploading > 0}>{uploading ? "Uploading image…" : busy ? "Saving…" : "Save category"}</Button>
      </div>
    </form>
  );
}
