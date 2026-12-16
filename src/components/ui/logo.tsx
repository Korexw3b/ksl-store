/* eslint-disable @next/next/no-img-element */
import { BRAND } from "@/lib/config";

/** The official KSL logo — original artwork, proportions preserved. */
export function Logo({
  tone = "dark",
  height = 28,
  className = "",
  srcOverride,
}: {
  tone?: "dark" | "light";
  height?: number;
  className?: string;
  srcOverride?: string | null;
}) {
  const src = srcOverride || (tone === "dark" ? BRAND.logoBlack : BRAND.logoWhite);
  return (
    <img
      src={src}
      alt="KSL — Korex Smart Luxury"
      height={height}
      width={srcOverride ? undefined : Math.round(height * BRAND.logoRatio)}
      style={{ height, width: "auto" }}
      className={className}
    />
  );
}
