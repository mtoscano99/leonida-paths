import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import PageTransition from "@/components/PageTransition";
import SpoilerSettings from "@/components/SpoilerSettings";
import SignOutButton from "@/components/SignOutButton";
import { getSupabaseServer } from "@/lib/supabase/server";
import { campaign as seed } from "@/lib/data/seed";
import { predictEnding } from "@/lib/engine/endings";
import { Trophy } from "lucide-react";

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("profile");
  const ta = await getTranslations("auth");
  const pt = locale === "pt";
  const sb = await getSupabaseServer();
  let profile: { username: string; xp: number; reputation: number } | null = null;
  let runs: { id: string; name: string; is_public: boolean; share_slug: string; run_picks: { decision_id: string; option_id: string }[] }[] = [];
  let achievements: { achievement_key: string }[] = [];
  if (sb) {
    const { data: { user } } = await sb.auth.getUser();
    if (user) {
      const { data: p } = await sb.from("profiles").select("username, xp, reputation").eq("id", user.id).single();
      profile = p;
      const { data: r } = await sb.from("runs").select("id, name, is_public, share_slug, run_picks(decision_id, option_id)").eq("user_id", user.id).order("updated_at", { ascending: false });
      runs = (r as never) ?? [];
      const { data: a } = await sb.from("user_achievements").select("achievement_key").eq("user_id", user.id);
      achievements = a ?? [];
    }
  }
  return (
    <PageTransition>
      <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
      {!profile ? (
        <div className="mt-6 rounded-xl border border-surface-2 bg-surface p-6 text-center">
          <Link href="/entrar" className="btn-neon inline-block min-h-11 rounded-xl px-6 py-3 text-neon-pink">{ta("signInTitle")}</Link>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-surface-2 bg-surface p-5">
            <div className="flex size-14 items-center justify-center rounded-full gradient-sunset font-title text-2xl text-bg">{profile.username.slice(0, 2).toUpperCase()}</div>
            <div className="flex-1">
              <p className="font-title text-xl">{profile.username}</p>
              <p className="text-sm text-text-muted">{t("xp")}: <span className="text-sunset-yellow">{profile.xp}</span> · {t("reputation")}: <span className="text-neon-cyan">{profile.reputation}</span></p>
            </div>
            <SignOutButton />
          </div>
          <h2 className="mt-8 font-hud text-xl text-neon-cyan">{t("runs")}</h2>
          {runs.length === 0 ? <p className="mt-3 text-sm text-text-muted">{t("noRuns")}</p> : (
            <ul className="mt-3 space-y-2">
              {runs.map((r) => {
                const picks = Object.fromEntries((r.run_picks ?? []).map((p) => [p.decision_id, p.option_id]));
                const { result } = predictEnding(seed, picks);
                return (
                  <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-surface-2 bg-surface px-4 py-3">
                    <span className="font-medium">{r.name}</span>
                    <span className="text-xs text-text-muted">{r.is_public ? t("publicRun") : t("privateRun")}</span>
                    <span className="ml-auto font-script text-neon-pink">{pt ? result.ending.titlePt : result.ending.titleEn}</span>
                  </li>
                );
              })}
            </ul>
          )}
          <h2 className="mt-8 font-hud text-xl text-sunset-yellow">{t("achievements")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {achievements.map((a) => (
              <span key={a.achievement_key} className="rounded-full border border-sunset-yellow px-3 py-1 text-sm text-sunset-yellow"><Trophy size={14} className="inline" aria-hidden /> {a.achievement_key}</span>
            ))}
          </div>
        </>
      )}
      <div className="mt-10"><SpoilerSettings /></div>
    </PageTransition>
  );
}
