"use client";
import Link from "next/link";
import { useCatalog } from "@/components/providers";

/** Thin, editable announcement strip shown under the header area on the home page. */
export function Announcement() {
  const { settings } = useCatalog();
  const a = settings.announcement;
  return (
    <>
      {a.enabled && a.text && (
        <div className="overflow-hidden bg-ink py-2 text-white">
          <Link href={a.link || "/shop"} className="flex w-max animate-marquee gap-10 whitespace-nowrap">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="label flex items-center gap-10 text-white/85" aria-hidden={i > 0}>
                {a.text}
                <span className="inline-block h-2.5 w-4 -skew-x-[20deg] bg-cobalt" />
              </span>
            ))}
          </Link>
        </div>
      )}
    </>
  );
}

/** Honest notice shown while the storefront runs on the sample catalogue. */
export function PreviewNotice({ className = "" }: { className?: string }) {
  const { source, error } = useCatalog();
  if (source === "database" && !error) return null;
  return (
    <p className={`rounded-xl bg-cobalt/[0.08] px-3.5 py-2.5 text-[12px] font-medium leading-snug text-cobalt ${className}`} role="note">
      {error
        ? error
        : "Preview mode: sample products and stock photos are shown until the KSL store database is connected."}
    </p>
  );
}
