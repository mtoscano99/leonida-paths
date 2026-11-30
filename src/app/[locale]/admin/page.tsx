import { getTranslations, setRequestLocale } from "next-intl/server";
import PageTransition from "@/components/PageTransition";
import AdminQueue from "@/components/AdminQueue";
import { getSupabaseServer } from "@/lib/supabase/server";

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  let isMod = false;
  let queue: { id: string; type: string; payload: { title?: string; body?: string }; evidence_url: string; created_at: string; profiles?: { username?: string } }[] = [];
  let reports: { id: string; target_type: string; reason: string }[] = [];
  let configured = false;
  const sb = await getSupabaseServer();
  if (sb) {
    configured = true;
    const { data: { user } } = await sb.auth.getUser();
    if (user) {
      const { data: p } = await sb.from("profiles").select("role").eq("id", user.id).single();
      isMod = !!p && ["moderator", "admin"].includes(p.role);
      if (isMod) {
        const { data: q } = await sb.from("submissions").select("id, type, payload, evidence_url, created_at, profiles(username)").eq("status", "pending").order("created_at");
        queue = (q as never) ?? [];
        const { data: r } = await sb.from("reports").select("id, target_type, reason").eq("resolved", false).limit(50);
        reports = r ?? [];
      }
    }
  }
  return (
    <PageTransition>
      <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
      {!configured ? (
        <p className="mt-4 rounded-lg border border-sunset-yellow/50 p-3 text-sm text-sunset-yellow">{t("configNeeded")}</p>
      ) : !isMod ? (
        <p className="mt-4 rounded-lg border border-danger/50 p-3 text-sm text-danger">{t("forbidden")}</p>
      ) : (
        <AdminQueue queue={queue} reports={reports} />
      )}
    </PageTransition>
  );
}
