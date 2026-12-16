import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const styles = {
  primary: "bg-cobalt text-white hover:bg-cobalt-deep shadow-[0_8px_24px_-10px_rgba(20,87,255,.8)]",
  dark: "bg-ink text-white hover:bg-char",
  light: "bg-white text-ink hover:bg-mist",
  outline: "border border-current bg-transparent",
  ghost: "bg-mist text-ink hover:bg-line",
} as const;

export type ButtonVariant = keyof typeof styles;

export const buttonClass = (variant: ButtonVariant = "primary", extra = "") =>
  `relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-[13px] font-bold uppercase tracking-[0.08em] transition duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 ${styles[variant]} ${extra}`;

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button {...props} className={buttonClass(variant, className)} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  href,
  children,
}: {
  variant?: ButtonVariant;
  className?: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}
