import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getCampaign } from "@/lib/data/content";
import SpoilerGate from "@/components/SpoilerGate";
import PageTransition from "@/components/PageTransition";
import WantedStars from "@/components/WantedStars";
import CharacterBadge from "@/components/CharacterBadge";
import ConfidenceBadge from "@/components/ConfidenceBadge";
import MissionDecision from "@/components/MissionDecision";
import { Link } from "@/i18n/routing";

export const revalidate = 3600;

export default async function MissionPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("mission");
  const tc = await getTranslations("common");
  const campaign = await getCampaign();
  const mission = campaign.missions.find((m) => m.slug === slug);
  if (!mission) notFound();
  const chapter = campaign.chapters.find((c) => c.id === mission.chapterId)!;
  const decisions = campaign.decisions.filter((d) => d.missionId === mission.id).sort((a, b) => a.orderIndex - b.orderIndex);
  const pt = locale === "pt";
  return (
    <PageTransition>
      <Link href={`/capitulo/${chapter.slug}`} className="text-sm text-neon-cyan hover:underline">← {pt ? chapter.titlePt : chapter.titleEn}</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-title text-3xl">{pt ? mission.titlePt : mission.titleEn}</h1>
        <CharacterBadge character={mission.character} />
        <ConfidenceBadge level={mission.confidence} />
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-sm text-text-muted">
        {mission.giver ? <span>{tc("giver")}: {mission.giver}</span> : null}
        {mission.location ? <span>📍 {mission.location}</span> : null}
        {mission.isOptional ? <span className="rounded bg-surface-2 px-1.5 py-0.5">{tc("optional")}</span> : null}
      </div>
      <p className="mt-4 text-text-muted">{pt ? mission.summaryPt : mission.summaryEn}</p>
      <SpoilerGate chapter={chapter.number}>
        <h2 className="mt-8 font-hud text-2xl text-sunset-orange">{t("decisions")}</h2>
        {decisions.length === 0 ? (
          <p className="mt-3 rounded-xl border border-surface-2 bg-surface p-4 text-sm text-text-muted">
            {pt ? "Nenhuma decisão registrada nesta missão ainda. Viu uma? Envie pela comunidade." : "No decision recorded for this mission yet. Seen one? Submit it via the community."}
          </p>
        ) : (
          <div className="mt-4 space-y-6">
            {decisions.map((d) => (
              <MissionDecision key={d.id} decision={d} options={campaign.options.filter((o) => o.decisionId === d.id)} missions={campaign.missions} />
            ))}
          </div>
        )}
      </SpoilerGate>
    </PageTransition>
  );
}
