import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { Logo } from "@/components/ui/logo";

export const metadata = { title: "Setup" };

const steps = [
  ["Create a Supabase project", "Sign up at supabase.com and create a new project (the free tier is enough to start)."],
  ["Create the database", "Open SQL Editor in Supabase, paste the contents of supabase/migrations/0001_init.sql from this project and run it. This creates products, categories, settings, customer profiles, wishlists, the image bucket and all security rules."],
  ["Add environment variables", "Copy .env.example to .env.local (and to your hosting provider). Fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from Supabase → Project Settings → API. No secret keys are needed."],
  ["Create your admin user", "Supabase → Authentication → Users → Add user (email + password). Then in the SQL editor run: insert into public.admins (user_id) select id from auth.users where email = 'your@email';"],
  ["Restart & sign in", "Restart the site, open /admin/login and sign in. Add your products — the sample catalogue disappears as soon as the database is connected."],
];

export default function SetupPage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-10">
      <Logo height={40} />
      <h1 className="font-display mt-8 text-5xl">Admin <span className="text-cobalt">setup</span></h1>
      {isSupabaseConfigured ? (
        <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-[14px] text-emerald-800">
          The database is connected. <Link href="/admin/login" className="font-bold underline">Go to admin sign-in →</Link>
        </p>
      ) : (
        <p className="mt-4 rounded-xl bg-cobalt/10 p-4 text-[14px] text-cobalt">
          Awaiting configuration: the admin dashboard needs a database before it can save products, images and settings. Nothing is simulated — follow these steps once.
        </p>
      )}
      <ol className="mt-8 space-y-4">
        {steps.map(([t, d], i) => (
          <li key={t} className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-line">
            <span className="font-display text-3xl text-cobalt">{i + 1}</span>
            <div>
              <p className="font-bold">{t}</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-steel">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href="/" className="mt-8 inline-block text-[13px] font-semibold text-steel underline">← Back to the store</Link>
    </div>
  );
}
