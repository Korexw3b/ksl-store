import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <PageShell eyebrow="Legal" title={<>Privacy <span className="text-cobalt">policy</span></>}>
      <p className="rounded-xl bg-cobalt/[0.08] p-3 text-[13px] text-cobalt">
        Draft for review: this describes how the website currently works. Please have it reviewed and completed before launch.
      </p>
      <h2>What we collect</h2>
      <p>
        <strong>Guests:</strong> your bag, wishlist and recent WhatsApp order references are stored only in your browser (local storage) on your device.
        When you check out, the name you enter is placed into a WhatsApp message on your device; it is not sent to our website&apos;s servers.
      </p>
      <p>
        <strong>Account holders:</strong> if you create an account we store your email address, name, optional phone number and saved wishlist items
        with our database provider (Supabase) so you can access them when signed in.
      </p>
      <h2>WhatsApp</h2>
      <p>Orders are sent by you through WhatsApp. Messages you send are handled under WhatsApp&apos;s own terms and privacy policy.</p>
      <h2>Your choices</h2>
      <p>You can clear your bag and wishlist at any time, and you can ask KSL on WhatsApp to delete your account data.</p>
    </PageShell>
  );
}
