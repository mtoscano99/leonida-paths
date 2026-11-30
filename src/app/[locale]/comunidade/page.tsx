import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import PageTransition from "@/components/PageTransition";
import CommunityClient from "@/components/CommunityClient";
import { getSupabaseServer } from "@/lib/supabase/server";

export default async function CommunityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("community");
  let submissions: unknown[] = [];
  let userId: string | null = null;
  const sb = await getSupabaseServer();
  if (sb) {
    const { data } = await sb.from("submissions").select("id, type, payload, evidence_url, status, score, created_at").in("status", ["pending", "approved"]).order("created_at", { ascending: false }).limit(50);
    submissions = data ?? [];
    const { data: { user } } = await sb.auth.getUser();
    userId = user?.id ?? null;
  }
  return (
    <PageTransition>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
          <p className="mt-1 text-text-muted">{t("subtitle")}</p>
        </div>
        <Link href="/enviar" className="btn-neon min-h-11 rounded-xl px-5 py-2.5 text-neon-pink">{t("submit")}</Link>
      </div>
      <CommunityClient submissions={submissions as never[]} signedIn={!!userId} />
    </PageTransition>
  );
}
