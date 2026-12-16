"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveSettings } from "@/app/admin/actions";
import { displayPhone } from "@/lib/format";
import type { StoreSettings } from "@/lib/types";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Card, SaveBar, Toggle } from "./ui";
import { ImageListEditor } from "./image-uploader";

function useSettingsForm(initial: StoreSettings) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [uploading, setUploading] = useState(0);
  const trackUpload = (b: boolean) => setUploading((n) => Math.max(0, n + (b ? 1 : -1)));
  const save = (patch: Partial<StoreSettings>) => (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) return;
    setErr(null);
    setMsg(null);
    start(async () => {
      const r = await saveSettings(patch);
      if (!r.ok) return setErr(r.error);
      setMsg("Saved — the store is updated.");
      router.refresh();
    });
  };
  return { s, setS, busy, msg, err, save, uploading, trackUpload };
}

/** datetime-local <-> ISO helpers */
const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null);

export function HomepageForm({ settings }: { settings: StoreSettings }) {
  const { s, setS, busy, msg, err, save, uploading, trackUpload } = useSettingsForm(settings);
  const hero = s.hero, promo = s.promo, story = s.story, ann = s.announcement;
  const setHero = (p: Partial<typeof hero>) => setS({ ...s, hero: { ...hero, ...p } });
  const setPromo = (p: Partial<typeof promo>) => setS({ ...s, promo: { ...promo, ...p } });
  const setStory = (p: Partial<typeof story>) => setS({ ...s, story: { ...story, ...p } });
  const setAnn = (p: Partial<typeof ann>) => setS({ ...s, announcement: { ...ann, ...p } });

  return (
    <form onSubmit={save({ hero, promo, story, announcement: ann })} className="space-y-4">
      <h1 className="font-display text-5xl">Home<span className="text-cobalt">page</span></h1>
      <p className="text-[13px] text-steel">Featured products and new arrivals are chosen per product (Products → Visibility).</p>

      <Card title="Announcement bar">
        <Toggle label="Show announcement" checked={ann.enabled} onChange={(enabled) => setAnn({ enabled })} />
        <Field label="Text"><Input value={ann.text} maxLength={120} onChange={(e) => setAnn({ text: e.target.value })} /></Field>
        <Field label="Link" hint="e.g. /shop or /shop?category=sneakers"><Input value={ann.link} onChange={(e) => setAnn({ link: e.target.value })} /></Field>
      </Card>

      <Card title="Hero" description="The first thing customers see.">
        <Field label="Small label above headline"><Input value={hero.eyebrow} maxLength={60} onChange={(e) => setHero({ eyebrow: e.target.value })} /></Field>
        <Field label="Headline" hint="One line per row. Wrap words in *asterisks* to make them blue.">
          <Textarea value={hero.headline} maxLength={120} onChange={(e) => setHero({ headline: e.target.value })} className="font-mono !text-[14px]" />
        </Field>
        <Field label="Supporting text"><Textarea value={hero.body} maxLength={240} onChange={(e) => setHero({ body: e.target.value })} className="!min-h-20" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Button text"><Input value={hero.ctaLabel} maxLength={30} onChange={(e) => setHero({ ctaLabel: e.target.value })} /></Field>
          <Field label="Button link"><Input value={hero.ctaLink} onChange={(e) => setHero({ ctaLink: e.target.value })} /></Field>
          <Field label="Second link text"><Input value={hero.secondaryLabel} maxLength={30} onChange={(e) => setHero({ secondaryLabel: e.target.value })} /></Field>
          <Field label="Second link"><Input value={hero.secondaryLink} onChange={(e) => setHero({ secondaryLink: e.target.value })} /></Field>
        </div>
        <ImageListEditor onBusyChange={trackUpload} value={hero.images} onChange={(images) => setHero({ images })} max={6} folder="hero" label="Hero images (slideshow; portrait works best)" />
      </Card>

      <Card title="Promotional banner" description="Only shown when enabled and within the dates you set.">
        <Toggle label="Show promotion" checked={promo.enabled} onChange={(enabled) => setPromo({ enabled })} />
        <Field label="Label"><Input value={promo.eyebrow} maxLength={30} onChange={(e) => setPromo({ eyebrow: e.target.value })} /></Field>
        <Field label="Headline"><Input value={promo.headline} maxLength={60} onChange={(e) => setPromo({ headline: e.target.value })} /></Field>
        <Field label="Supporting text"><Textarea value={promo.body} maxLength={200} onChange={(e) => setPromo({ body: e.target.value })} className="!min-h-20" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Button text"><Input value={promo.ctaLabel} maxLength={30} onChange={(e) => setPromo({ ctaLabel: e.target.value })} /></Field>
          <Field label="Destination link"><Input value={promo.ctaLink} onChange={(e) => setPromo({ ctaLink: e.target.value })} /></Field>
          <Field label="Starts (optional)"><Input type="datetime-local" value={toLocal(promo.startsAt)} onChange={(e) => setPromo({ startsAt: fromLocal(e.target.value) })} /></Field>
          <Field label="Ends (optional)"><Input type="datetime-local" value={toLocal(promo.endsAt)} onChange={(e) => setPromo({ endsAt: fromLocal(e.target.value) })} /></Field>
        </div>
        <ImageListEditor onBusyChange={trackUpload} value={promo.imageUrl ? [promo.imageUrl] : []} onChange={(u) => setPromo({ imageUrl: u[0] ?? "" })} max={1} folder="promo" label="Promotion image" />
        {promo.enabled && !promo.headline && <p className="text-[12px] text-cobalt">Add a headline — the banner stays hidden without one.</p>}
      </Card>

      <Card title="Brand story">
        <Field label="Heading" hint="The last word is highlighted in blue."><Input value={story.heading} maxLength={80} onChange={(e) => setStory({ heading: e.target.value })} /></Field>
        <Field label="Text"><Textarea value={story.body} maxLength={800} onChange={(e) => setStory({ body: e.target.value })} /></Field>
        <ImageListEditor onBusyChange={trackUpload} value={story.imageUrl ? [story.imageUrl] : []} onChange={(u) => setStory({ imageUrl: u[0] ?? "" })} max={1} folder="editorial" label="Main image" />
        <ImageListEditor onBusyChange={trackUpload} value={story.secondaryImageUrl ? [story.secondaryImageUrl] : []} onChange={(u) => setStory({ secondaryImageUrl: u[0] ?? "" })} max={1} folder="editorial" label="Detail image" />
      </Card>

      <SaveBar busy={busy} uploading={uploading} message={msg} error={err} />
    </form>
  );
}

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const { s, setS, busy, msg, err, save, uploading, trackUpload } = useSettingsForm(settings);
  const setSocial = (k: keyof StoreSettings["socials"], v: string) => setS({ ...s, socials: { ...s.socials, [k]: v } });

  return (
    <form
      onSubmit={save({
        storeName: s.storeName, tagline: s.tagline, logoUrl: s.logoUrl, logoLightUrl: s.logoLightUrl,
        whatsappBusiness: s.whatsappBusiness, whatsappRegular: s.whatsappRegular,
        contactEmail: s.contactEmail, contactPhone: s.contactPhone, contactAddress: s.contactAddress,
        socials: s.socials, deliveryFee: s.deliveryFee,
      })}
      className="space-y-4"
    >
      <h1 className="font-display text-5xl">Set<span className="text-cobalt">tings</span></h1>

      <Card title="WhatsApp ordering" description="Checkout messages go to the WhatsApp Business number.">
        <Field label="WhatsApp Business number (checkout)" hint={`Customers order to: ${displayPhone(s.whatsappBusiness) || "—"}`}>
          <Input inputMode="tel" value={s.whatsappBusiness} onChange={(e) => setS({ ...s, whatsappBusiness: e.target.value })} required />
        </Field>
        <Field label="Regular WhatsApp number" hint="Shown on the Contact page."><Input inputMode="tel" value={s.whatsappRegular} onChange={(e) => setS({ ...s, whatsappRegular: e.target.value })} /></Field>
        <Field label="Delivery fee (₦, optional)" hint="Leave blank to confirm delivery costs on WhatsApp instead.">
          <Input inputMode="numeric" value={s.deliveryFee ?? ""} onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); setS({ ...s, deliveryFee: v ? Number(v) : null }); }} />
        </Field>
      </Card>

      <Card title="Brand">
        <Field label="Store name"><Input value={s.storeName} maxLength={60} onChange={(e) => setS({ ...s, storeName: e.target.value })} /></Field>
        <Field label="Tagline"><Input value={s.tagline} maxLength={60} onChange={(e) => setS({ ...s, tagline: e.target.value })} /></Field>
        <p className="text-[12px] text-steel">The official KSL logo is built in. Upload replacements only if the logo changes (transparent PNG).</p>
        <ImageListEditor onBusyChange={trackUpload} value={s.logoUrl ? [s.logoUrl] : []} onChange={(u) => setS({ ...s, logoUrl: u[0] ?? null })} max={1} folder="brand" label="Logo for light backgrounds (dark logo)" />
        <ImageListEditor onBusyChange={trackUpload} value={s.logoLightUrl ? [s.logoLightUrl] : []} onChange={(u) => setS({ ...s, logoLightUrl: u[0] ?? null })} max={1} folder="brand" label="Logo for dark backgrounds (white logo)" />
      </Card>

      <Card title="Contact information" description="Only filled-in details are shown on the site.">
        <Field label="Email"><Input type="email" value={s.contactEmail} onChange={(e) => setS({ ...s, contactEmail: e.target.value })} /></Field>
        <Field label="Phone"><Input inputMode="tel" value={s.contactPhone} onChange={(e) => setS({ ...s, contactPhone: e.target.value })} /></Field>
        <Field label="Address"><Textarea value={s.contactAddress} maxLength={300} onChange={(e) => setS({ ...s, contactAddress: e.target.value })} className="!min-h-20" /></Field>
      </Card>

      <Card title="Social media" description="Full profile links (https://…). Empty links are hidden.">
        {(["instagram", "tiktok", "x", "facebook", "youtube"] as const).map((k) => (
          <Field key={k} label={k === "x" ? "X (Twitter)" : k[0].toUpperCase() + k.slice(1)}>
            <Input type="url" placeholder="https://" value={s.socials[k]} onChange={(e) => setSocial(k, e.target.value)} />
          </Field>
        ))}
      </Card>

      <Card title="Change admin password">
        <p className="text-[13px] text-steel">Manage admin users and passwords in Supabase → Authentication. Add or remove admins in the <code>admins</code> table.</p>
      </Card>

      <SaveBar busy={busy} uploading={uploading} message={msg} error={err} />
    </form>
  );
}
