import type { ReactNode } from "react";

export function PageShell({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl px-5 pb-nav pt-[calc(var(--header-h)+28px)]">
      <p className="label flex items-center gap-2 text-steel"><span className="h-[2px] w-5 bg-cobalt" />{eyebrow}</p>
      <h1 className="font-display mt-3 text-[clamp(2.8rem,15vw,5rem)]">{title}</h1>
      <div className="mt-8 space-y-5 pb-16 text-[15px] leading-relaxed text-char [&_h2]:font-display [&_h2]:pt-4 [&_h2]:text-2xl">{children}</div>
    </div>
  );
}
