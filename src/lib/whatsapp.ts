import { formatNaira } from "./format";

export interface OrderLine {
  name: string;
  variantLabel: string | null;
  variant: string | null;
  quantity: number;
  unitPrice: number;
}

export interface OrderInput {
  customerName: string;
  lines: OrderLine[];
  reference: string;
  deliveryFee: number | null;
}

export function orderTotals(lines: OrderLine[], deliveryFee: number | null) {
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  return { subtotal, total: deliveryFee != null ? subtotal + deliveryFee : subtotal };
}

export function buildOrderMessage({ customerName, lines, reference, deliveryFee }: OrderInput): string {
  const { subtotal, total } = orderTotals(lines, deliveryFee);
  const out: string[] = [];
  out.push("Hello KSL! I'd like to place an order.", "");
  out.push("*CUSTOMER DETAILS*", `Name: ${customerName.trim()}`, "");
  out.push("*ORDER DETAILS*");
  lines.forEach((l, i) => {
    out.push(`${i + 1}. ${l.name}`);
    if (l.variant) out.push(`    ${l.variantLabel || "Variant/Size"}: ${l.variant}`);
    out.push(`    Quantity: ${l.quantity}`);
    out.push(`    Unit Price: ${formatNaira(l.unitPrice)}`);
    out.push(`    Total: ${formatNaira(l.unitPrice * l.quantity)}`);
  });
  out.push("", "*ORDER SUMMARY*", `Subtotal: ${formatNaira(subtotal)}`);
  if (deliveryFee != null) {
    out.push(`Delivery: ${formatNaira(deliveryFee)}`, `Total: ${formatNaira(total)}`);
  }
  out.push("", `Order Reference: ${reference}`, "");
  out.push(
    deliveryFee != null
      ? "Please confirm product availability."
      : "Please confirm product availability and delivery arrangements.",
  );
  out.push("", "Thank you!");
  return out.join("\n");
}

export function whatsappUrl(number: string, message?: string) {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
