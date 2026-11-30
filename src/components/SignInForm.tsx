"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

export default function SignInForm() {
  const t = useTranslations("auth");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  if (!supabaseConfigured) {
    return (
      <div className="rounded-xl border border-surface-2 bg-surface p-6 text-center">
        <h1 className="font-title text-2xl">{t("signInTitle")}</h1>
        <p className="mt-2 text-sm text-text-muted">{t("signInBody")}</p>
        <p className="mt-4 rounded-lg border border-sunset-yellow/50 p-3 text-sm text-sunset-yellow">{t("configNeeded")}</p>
      </div>
    );
  }


  const magic = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseBrowser();
    if (!sb) return;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/auth/callback` } });
    if (error) setError(error.message);
    else setSent(true);
  };

  return (
    <div className="rounded-xl border border-surface-2 bg-surface p-6">
      <h1 className="font-title text-2xl text-center">{t("signInTitle")}</h1>
      <p className="mt-2 text-center text-sm text-text-muted">{t("signInBody")}</p>
      {/* OAuth (google/discord) volta quando os providers forem configurados no Supabase */}
      <div className="my-5 border-t border-surface-2" />
      {sent ? (
        <p className="rounded-lg border border-palm-green/60 p-3 text-center text-sm text-palm-green">{t("emailSent")}</p>
      ) : (
        <form onSubmit={magic} className="space-y-3">
          <label className="block text-sm text-text-muted" htmlFor="magic-email">{t("email")}</label>
          <input
            id="magic-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("emailPlaceholder")}
            className="min-h-11 w-full rounded-lg border border-surface-2 bg-surface-2 px-3 text-text"
          />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button type="submit" className="btn-neon min-h-11 w-full rounded-xl px-4 py-3 text-neon-pink">{t("send")}</button>
        </form>
      )}
    </div>
  );
}
