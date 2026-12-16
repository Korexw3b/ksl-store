const naira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

/** ₦68,000 */
export function formatNaira(amount: number): string {
  return `₦${naira.format(Math.round(amount))}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Convert local Nigerian numbers (070…) or +234… into wa.me format (234…). */
export function toWhatsAppNumber(input: string): string {
  const digits = (input || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;
  return digits;
}

/** 2347057369433 -> 0705 736 9433 */
export function displayPhone(intl: string): string {
  const d = toWhatsAppNumber(intl);
  if (d.startsWith("234") && d.length === 13) {
    const local = `0${d.slice(3)}`;
    return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
  }
  return d ? `+${d}` : "";
}

/** KSL-261216-7Q4K: date + random, unique enough for a WhatsApp order reference. */
export function orderReference(date = new Date()): string {
  const y = String(date.getFullYear()).slice(2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const rand = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `KSL-${y}${m}${d}-${rand}`;
}
