"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { Logo } from "@/components/ui/logo";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const router = useRouter();
  const denied = useSearchParams().get("denied") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(denied ? "This account does not have admin access." : null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const db = getBrowserClient();
    if (!db) return;
    setBusy(true);
    setError(null);
    const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    const { data: isAdmin } = await db.rpc("is_admin");
    if (!isAdmin) {
      await db.auth.signOut();
      setError("This account does not have admin access.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  };

  return (
    <div className="grid min-h-svh place-items-center bg-ink px-5 py-10">
      <div className="w-full max-w-sm">
        <Logo tone="light" height={56} />
        <h1 className="font-display mt-8 text-5xl text-white">Admin<br /><span className="text-cobalt">sign in</span></h1>
        {!isSupabaseConfigured ? (
          <p className="mt-6 rounded-xl bg-white/10 p-4 text-[14px] text-white/80">
            The database isn&apos;t connected yet. <Link href="/admin/setup" className="font-bold text-white underline">See setup steps →</Link>
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4 rounded-[24px] bg-white p-5">
            <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></Field>
            <Field label="Password"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></Field>
            {error && <p role="alert" className="rounded-lg bg-cobalt/10 px-3 py-2 text-[13px] text-cobalt">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
          </form>
        )}
        <Link href="/" className="mt-6 inline-block text-[13px] text-white/60 underline">← Back to the store</Link>
      </div>
    </div>
  );
}
