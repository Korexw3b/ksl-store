"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Heart, LogOut, MessageCircle, Package, Settings, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useCatalog } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { displayPhone, formatNaira } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";
import { useShop } from "@/store/shop";
import { useShopHydrated } from "@/store/hooks";

export function AccountView() {
  const db = getBrowserClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!db) return;
    db.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });
    const { data } = db.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, [db]);

  return (
    <div className="mx-auto max-w-xl px-4 pb-nav pt-[calc(var(--header-h)+24px)]">
      <h1 className="font-display text-[clamp(3rem,16vw,5rem)]">
        {user ? <>Hi, <span className="text-cobalt">{(user.user_metadata?.full_name as string)?.split(" ")[0] || "there"}</span></> : <>Ac<span className="text-cobalt">count</span></>}
      </h1>

      {loading ? (
        <div className="mt-6 space-y-3"><div className="skeleton h-40 rounded-3xl" /><div className="skeleton h-24 rounded-3xl" /></div>
      ) : !isSupabaseConfigured ? (
        <div className="mt-5 rounded-3xl border border-dashed border-cobalt/50 bg-cobalt/[0.04] p-5">
          <p className="label text-cobalt">Awaiting configuration</p>
          <p className="mt-2 text-[14px] leading-relaxed text-char">
            Customer sign-in will be available once the KSL store database is connected. You don&apos;t need an account to shop —
            browse, save favourites and order via WhatsApp as a guest.
          </p>
        </div>
      ) : user ? (
        <Profile user={user} />
      ) : (
        <AuthForms />
      )}

      <GuestTools />
    </div>
  );
}

function AuthForms() {
  const db = getBrowserClient()!;
  const [mode, setMode] = useState<"signin" | "register" | "reset">("signin");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "ok"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const email = form.email.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg({ type: "error", text: "Enter a valid email address." });
    if (mode !== "reset" && form.password.length < 8) return setMsg({ type: "error", text: "Password must be at least 8 characters." });
    if (mode === "register" && form.name.trim().length < 2) return setMsg({ type: "error", text: "Please enter your name." });
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await db.auth.signInWithPassword({ email, password: form.password });
        if (error) throw error;
      } else if (mode === "register") {
        const { data, error } = await db.auth.signUp({
          email,
          password: form.password,
          options: { data: { full_name: form.name.trim() }, emailRedirectTo: `${location.origin}/account` },
        });
        if (error) throw error;
        if (!data.session) setMsg({ type: "ok", text: "Check your email to confirm your account, then sign in." });
      } else {
        const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/account` });
        if (error) throw error;
        setMsg({ type: "ok", text: "If an account exists for that email, a reset link is on its way." });
      }
    } catch (err) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    { k: "signin", label: "Sign in" },
    { k: "register", label: "Register" },
  ] as const;

  return (
    <div className="mt-5 rounded-[28px] bg-mist p-5">
      {mode !== "reset" && (
        <div className="relative mb-5 grid grid-cols-2 rounded-full bg-white p-1" role="tablist">
          {tabs.map((t) => (
            <button key={t.k} role="tab" aria-selected={mode === t.k} onClick={() => { setMode(t.k); setMsg(null); }} className={`relative h-10 rounded-full text-[12px] font-bold uppercase tracking-wider ${mode === t.k ? "text-white" : "text-steel"}`}>
              {mode === t.k && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-ink" />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4" noValidate>
        {mode === "reset" && <p className="text-[14px] text-char">Enter your email and we&apos;ll send you a link to reset your password.</p>}
        {mode === "register" && (
          <Field label="Full name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" maxLength={80} /></Field>
        )}
        <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" inputMode="email" /></Field>
        {mode !== "reset" && (
          <Field label="Password" hint={mode === "register" ? "At least 8 characters." : undefined}>
            <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete={mode === "register" ? "new-password" : "current-password"} />
          </Field>
        )}
        <AnimatePresence>
          {msg && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} role="alert" className={`rounded-xl px-3 py-2.5 text-[13px] ${msg.type === "error" ? "bg-cobalt/10 text-cobalt" : "bg-white text-char"}`}>
              {msg.text}
            </motion.p>
          )}
        </AnimatePresence>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "register" ? "Create account" : "Send reset link"}
        </Button>
        <button type="button" onClick={() => { setMode(mode === "reset" ? "signin" : "reset"); setMsg(null); }} className="w-full text-center text-[12.5px] font-semibold text-steel underline underline-offset-4">
          {mode === "reset" ? "Back to sign in" : "Forgot your password?"}
        </button>
      </form>
    </div>
  );
}

function Profile({ user }: { user: User }) {
  const db = getBrowserClient()!;
  const [profile, setProfile] = useState({ full_name: (user.user_metadata?.full_name as string) ?? "", phone: "" });
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [open, setOpen] = useState<"profile" | "security" | null>(null);

  useEffect(() => {
    db.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) setProfile((cur) => ({ full_name: data.full_name || cur.full_name, phone: data.phone ?? "" }));
      setLoaded(true);
    });
  }, [db, user.id]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loaded) return;
    const full_name = profile.full_name.trim().slice(0, 80);
    if (full_name.length < 2) return setStatus("Please enter your name.");
    const { error } = await db.from("profiles").upsert({ id: user.id, full_name, phone: profile.phone.trim().slice(0, 30) });
    if (!error) await db.auth.updateUser({ data: { full_name } });
    setStatus(error ? error.message : "Profile saved.");
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) return setStatus("Password must be at least 8 characters.");
    const { error } = await db.auth.updateUser({ password: newPassword });
    setStatus(error ? error.message : "Password updated.");
    if (!error) setNewPassword("");
  };

  return (
    <div className="mt-5 space-y-3">
      <div className="rounded-[24px] bg-ink p-5 text-white">
        <p className="label text-white/50">Signed in as</p>
        <p className="mt-1 truncate text-[15px] font-semibold">{user.email}</p>
      </div>
      {status && <p role="status" className="rounded-xl bg-cobalt/10 px-3 py-2.5 text-[13px] text-cobalt">{status}</p>}
      <Row icon={Settings} label="Profile information" onClick={() => setOpen(open === "profile" ? null : "profile")} expanded={open === "profile"} />
      {open === "profile" && (
        <form onSubmit={saveProfile} className="space-y-3 rounded-2xl border border-line p-4">
          <Field label="Full name"><Input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} maxLength={80} autoComplete="name" /></Field>
          <Field label="Phone (optional)"><Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} maxLength={30} inputMode="tel" autoComplete="tel" /></Field>
          <Button type="submit" variant="dark" className="w-full" disabled={!loaded}>{loaded ? "Save profile" : "Loading…"}</Button>
        </form>
      )}
      <Row icon={Settings} label="Account settings" onClick={() => setOpen(open === "security" ? null : "security")} expanded={open === "security"} />
      {open === "security" && (
        <form onSubmit={changePassword} className="space-y-3 rounded-2xl border border-line p-4">
          <Field label="New password" hint="At least 8 characters."><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" /></Field>
          <Button type="submit" variant="dark" className="w-full">Update password</Button>
        </form>
      )}
      <button onClick={() => db.auth.signOut()} className="flex w-full items-center gap-3 rounded-2xl border border-line px-4 py-4 text-left text-[14px] font-semibold transition hover:border-ink">
        <LogOut size={18} className="text-cobalt" /> Log out
      </button>
    </div>
  );
}

function Row({ icon: Icon, label, onClick, expanded }: { icon: typeof Settings; label: string; onClick: () => void; expanded: boolean }) {
  return (
    <button onClick={onClick} aria-expanded={expanded} className="flex w-full items-center gap-3 rounded-2xl border border-line px-4 py-4 text-left text-[14px] font-semibold transition hover:border-ink">
      <Icon size={18} className="text-cobalt" /> <span className="flex-1">{label}</span>
      <ChevronRight size={17} className={`text-steel transition ${expanded ? "rotate-90" : ""}`} />
    </button>
  );
}

/** Guest-friendly tools that work with or without an account. */
function GuestTools() {
  const hydrated = useShopHydrated();
  const { settings } = useCatalog();
  const wishlist = useShop((s) => s.wishlist.length);
  const cart = useShop((s) => s.cart.reduce((n, c) => n + c.quantity, 0));
  const orders = useShop((s) => s.orderRequests);

  return (
    <div className="mt-8 space-y-8">
      <div className="grid grid-cols-2 gap-3">
        <Link href="/wishlist" className="rounded-[22px] bg-mist p-4 transition active:scale-[0.98]">
          <Heart size={20} className="text-cobalt" />
          <p className="font-display mt-6 text-3xl">{hydrated ? wishlist : "–"}</p>
          <p className="text-[12px] font-semibold text-steel">Saved items</p>
        </Link>
        <Link href="/cart" className="rounded-[22px] bg-mist p-4 transition active:scale-[0.98]">
          <ShoppingBag size={20} className="text-cobalt" />
          <p className="font-display mt-6 text-3xl">{hydrated ? cart : "–"}</p>
          <p className="text-[12px] font-semibold text-steel">In your bag</p>
        </Link>
      </div>

      <section aria-labelledby="orders-title">
        <h2 id="orders-title" className="font-display text-3xl">WhatsApp orders</h2>
        <p className="mt-1 text-[12.5px] text-steel">Order messages started from this device. Orders are confirmed by KSL in WhatsApp.</p>
        {hydrated && orders.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-line p-5 text-center text-[13px] text-steel">No orders started yet.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {orders.map((o) => (
              <li key={o.reference} className="rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between">
                  <p className="label flex items-center gap-1.5 font-semibold text-cobalt"><Package size={13} /> {o.reference}</p>
                  <p className="text-[12px] text-steel">{new Date(o.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
                <p className="mt-2 text-[13px] text-char">{o.lines.map((l) => `${l.quantity}× ${l.name}${l.variant ? ` (${l.variant})` : ""}`).join(", ")}</p>
                <p className="mt-1 text-[13px] font-bold">{formatNaira(o.subtotal)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <a href={whatsappUrl(settings.whatsappBusiness, "Hello KSL! I need help with an order.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl bg-ink p-4 text-white">
        <span className="grid size-10 place-items-center rounded-full bg-cobalt"><MessageCircle size={18} /></span>
        <span className="flex-1">
          <span className="block text-[13.5px] font-bold">Need help? Chat with KSL</span>
          <span className="block text-[12px] text-white/60">{displayPhone(settings.whatsappBusiness)}</span>
        </span>
        <ChevronRight size={18} className="text-white/60" />
      </a>
    </div>
  );
}
