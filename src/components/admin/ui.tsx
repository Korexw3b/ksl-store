"use client";
import type { ReactNode } from "react";

export function Card({ title, children, description }: { title?: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-[22px] border border-line bg-white p-4">
      {title && <h2 className="font-display text-xl">{title}</h2>}
      {description && <p className="mt-1 text-[12.5px] text-steel">{description}</p>}
      <div className={title ? "mt-4 space-y-4" : "space-y-4"}>{children}</div>
    </section>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-mist px-3.5 py-3">
      <span>
        <span className="block text-[14px] font-semibold">{label}</span>
        {hint && <span className="block text-[12px] text-steel">{hint}</span>}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-line transition peer-checked:bg-cobalt peer-focus-visible:ring-2 peer-focus-visible:ring-cobalt after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
    </label>
  );
}

export function StatusPill({ status }: { status: string }) {
  const cls = status === "active" ? "bg-emerald-50 text-emerald-700" : status === "draft" ? "bg-amber-50 text-amber-700" : "bg-mist text-steel";
  return <span className={`label rounded-full px-2 py-0.5 font-semibold ${cls}`}>{status}</span>;
}

export function SaveBar({ busy, uploading = 0, message, error, label = "Save changes", onClick }: { busy: boolean; uploading?: number; message?: string | null; error?: string | null; label?: string; onClick?: () => void }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-white/95 px-4 py-3 backdrop-blur" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
      {(error || message) && (
        <p role={error ? "alert" : "status"} className={`mb-2 text-[13px] font-medium ${error ? "text-cobalt" : "text-emerald-700"}`}>{error || message}</p>
      )}
      <button type={onClick ? "button" : "submit"} onClick={onClick} disabled={busy || uploading > 0} className="h-12 w-full rounded-full bg-cobalt text-[13px] font-bold uppercase tracking-wider text-white transition active:scale-[0.98] disabled:opacity-50">
        {uploading > 0 ? "Uploading image…" : busy ? "Saving…" : label}
      </button>
    </div>
  );
}
