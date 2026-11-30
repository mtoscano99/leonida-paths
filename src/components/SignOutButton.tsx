"use client";
import { useTranslations } from "next-intl";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useRouter } from "@/i18n/routing";

export default function SignOutButton() {
  const t = useTranslations("auth");
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        const sb = getSupabaseBrowser();
        if (sb) await sb.auth.signOut();
        router.push("/");
        router.refresh();
      }}
      className="min-h-11 rounded-lg border border-surface-2 px-4 py-2 text-sm text-text-muted hover:text-text"
    >
      {t("signOut")}
    </button>
  );
}
