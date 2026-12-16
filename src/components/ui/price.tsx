import { formatNaira } from "@/lib/format";

export function Price({
  price,
  compareAt,
  className = "",
  size = "sm",
}: {
  price: number;
  compareAt?: number | null;
  className?: string;
  size?: "sm" | "lg";
}) {
  const sale = compareAt != null && compareAt > price;
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className={`font-semibold tabular-nums ${size === "lg" ? "text-2xl" : "text-[13.5px]"} ${sale ? "text-cobalt" : ""}`}>
        {formatNaira(price)}
      </span>
      {sale && (
        <span className={`tabular-nums text-steel line-through ${size === "lg" ? "text-base" : "text-[12px]"}`}>
          <span className="sr-only">Previously </span>
          {formatNaira(compareAt!)}
        </span>
      )}
    </span>
  );
}
