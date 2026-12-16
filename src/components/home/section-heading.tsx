import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

export function SectionHeading({
  index,
  eyebrow,
  title,
  href,
  linkLabel = "View all",
  tone = "light",
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  href?: string;
  linkLabel?: string;
  tone?: "light" | "dark";
}) {
  return (
    <Reveal className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className={`label mb-2 flex items-center gap-2 ${tone === "dark" ? "text-white/55" : "text-steel"}`}>
          <span className="text-cobalt">{index}</span>
          <span className={`h-px w-5 ${tone === "dark" ? "bg-white/30" : "bg-steel/40"}`} />
          {eyebrow}
        </p>
        <h2 className="font-display text-[clamp(2.3rem,11vw,3.6rem)]">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className={`group mb-1 inline-flex shrink-0 items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider ${tone === "dark" ? "text-white" : "text-ink"}`}
        >
          {linkLabel}
          <span className="grid size-7 place-items-center rounded-full bg-cobalt text-white transition group-hover:translate-x-0.5">
            <ArrowRight size={13} />
          </span>
        </Link>
      )}
    </Reveal>
  );
}
