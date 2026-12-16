import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { getCatalog } from "@/lib/catalog";
import { displayPhone } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Contact", description: "Contact KSL on WhatsApp." };

export default async function ContactPage() {
  const { settings: s } = await getCatalog();
  const lines = [
    { label: "WhatsApp Business (orders)", number: s.whatsappBusiness, primary: true },
    { label: "WhatsApp", number: s.whatsappRegular, primary: false },
  ].filter((l) => l.number);
  return (
    <PageShell eyebrow="Contact" title={<>Let&apos;s <span className="text-cobalt">talk.</span></>}>
      <p>The fastest way to reach KSL is on WhatsApp: questions about products, sizes, availability, delivery or an existing order.</p>
      <div className="space-y-3 pt-2">
        {lines.map((l) => (
          <a key={l.number} href={whatsappUrl(l.number, "Hello KSL!")} target="_blank" rel="noopener noreferrer"
            className={`flex items-center gap-4 rounded-2xl p-4 ${l.primary ? "bg-ink text-white" : "border border-line"}`}>
            <span className="grid size-11 place-items-center rounded-full bg-cobalt text-white"><MessageCircle size={19} /></span>
            <span>
              <span className={`label block ${l.primary ? "text-white/55" : "text-steel"}`}>{l.label}</span>
              <span className="text-[17px] font-bold">{displayPhone(l.number)}</span>
            </span>
          </a>
        ))}
      </div>
      {s.contactEmail && <p>Email: <a className="font-semibold text-cobalt" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>}
      {s.contactPhone && <p>Phone: <a className="font-semibold text-cobalt" href={`tel:${s.contactPhone}`}>{s.contactPhone}</a></p>}
      {s.contactAddress && <p className="whitespace-pre-line">{s.contactAddress}</p>}
    </PageShell>
  );
}
