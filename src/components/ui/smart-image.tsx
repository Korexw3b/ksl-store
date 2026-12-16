"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useState } from "react";

/**
 * <img> with a branded fallback, so a missing or blocked photo never shows
 * as a broken image. Works with any URL (Supabase Storage, /public, stock).
 */
export function SmartImage({
  src,
  alt,
  className = "",
  priority = false,
  sizes,
  label,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  label?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // An image can finish (or fail) before hydration attaches onLoad/onError — check on mount.
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) {
      if (img.naturalWidth === 0) setFailed(true);
      else setLoaded(true);
    }
  }, []);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center overflow-hidden text-white/25 ${className}`}
        style={{ backgroundColor: "#17191f" }}
      >
        <span className="font-display -skew-x-12 px-3 text-center text-3xl text-white/15">
          {label ?? "KSL"}
        </span>
      </div>
    );
  }

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} ${loaded ? "" : "skeleton"} object-cover`}
    />
  );
}
