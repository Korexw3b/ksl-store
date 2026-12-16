"use client";
/* eslint-disable @next/next/no-img-element */
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { MEDIA_BUCKET } from "@/lib/supabase/env";

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Uploads images to Supabase Storage (admin-only by storage policy) and returns public URLs. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const db = getBrowserClient();
  if (!db) throw new Error("Storage is not configured.");
  if (!TYPES.includes(file.type)) throw new Error(`${file.name}: use JPG, PNG, WebP or AVIF.`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name}: larger than 8 MB.`);
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: "31536000", contentType: file.type });
  if (error) throw new Error(error.message);
  return db.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function ImageListEditor({
  value,
  onChange,
  folder,
  max = 12,
  label = "Images",
  onBusyChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  folder: string;
  max?: number;
  label?: string;
  /** lets the parent form block saving while an upload is in progress */
  onBusyChange?: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState("");

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    onBusyChange?.(true);
    setError(null);
    const added: string[] = [];
    for (const f of Array.from(files).slice(0, max - value.length)) {
      try {
        added.push(await uploadImage(f, folder));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed.");
      }
    }
    onChange([...value, ...added]);
    setBusy(false);
    onBusyChange?.(false);
    if (input.current) input.current.value = "";
  };

  const move = (i: number, d: number) => {
    const next = [...value];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <p className="label mb-1.5 font-semibold text-char">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {value.map((src, i) => (
          <div key={src + i} className="group relative aspect-square overflow-hidden rounded-xl bg-mist ring-1 ring-line">
            <img src={src} alt="" className="size-full object-cover" />
            {i === 0 && max > 1 && <span className="label absolute left-1.5 top-1.5 rounded bg-cobalt px-1.5 py-0.5 text-white">Main</span>}
            <button type="button" onClick={() => onChange(value.filter((_, x) => x !== i))} className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-white/90 shadow" aria-label="Remove image">
              <X size={14} />
            </button>
            {max > 1 && (
              <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-7 place-items-center rounded-full bg-white/90 shadow disabled:opacity-0" aria-label="Move left"><ArrowLeft size={13} /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="grid size-7 place-items-center rounded-full bg-white/90 shadow disabled:opacity-0" aria-label="Move right"><ArrowRight size={13} /></button>
              </div>
            )}
          </div>
        ))}
        {value.length < max && (
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-line text-steel transition hover:border-cobalt hover:text-cobalt">
            <span className="flex flex-col items-center gap-1 text-[11px] font-semibold">
              {busy ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={20} />}
              {busy ? "Uploading" : value.length ? "Add" : "Upload"}
            </span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept={TYPES.join(",")} multiple={max > 1} hidden onChange={(e) => onFiles(e.target.files)} />
      {value.length < max && (
        <div className="mt-2 flex gap-2">
          <div className="relative flex-1">
            <Link2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-steel" />
            <input value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)} placeholder="…or paste an https:// image URL" className="h-10 w-full rounded-lg border border-line pl-8 pr-2 text-[13px] outline-none focus:border-cobalt" />
          </div>
          <button type="button" className="rounded-lg bg-mist px-3 text-[12px] font-bold" onClick={() => {
            const u = urlDraft.trim();
            if (!/^https:\/\/\S+$/.test(u) && !u.startsWith("/")) return setError("Image URLs must start with https://");
            onChange([...value, u]); setUrlDraft(""); setError(null);
          }}>Add</button>
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-[12px] font-medium text-cobalt">{error}</p>}
    </div>
  );
}
