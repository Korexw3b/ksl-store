import type { ComponentProps, ReactNode } from "react";

export const inputClass =
  "h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] outline-none transition placeholder:text-steel/70 focus:border-cobalt focus:ring-4 focus:ring-cobalt/15 disabled:bg-mist";

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="label mb-1.5 block font-semibold text-char">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-steel">{hint}</span>}
    </label>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={`${inputClass} h-auto min-h-28 py-3 leading-relaxed ${props.className ?? ""}`} />;
}
