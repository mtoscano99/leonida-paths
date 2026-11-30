import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getCampaign } from "@/lib/data/content";
import MissionCard from "@/components/MissionCard";
import SpoilerGate from "@/components/SpoilerGate";
import PageTransition from "@/components/PageTransition";
import ChapterMap from "@/components/ChapterMap";

export const revalidate = 3600;

export default async function ChapterPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("chapter");
  const campaign = await getCampaign();
  const chapter = campaign.chapters.find((c) => c.slug === slug);
  if (!chapter) notFound();
  const missions = campaign.missions.filter((m) => m.chapterId === chapter.id).sort((a, b) => a.orderIndex - b.orderIndex);
  return (
    <PageTransition>
      <p className="font-hud uppercase tracking-widest text-sunset-orange">{t("missions")}</p>
      <h1 className="font-title gradient-sunset-text text-3xl">{locale === "pt" ? chapter.titlePt : chapter.titleEn}</h1>
      <p className="mt-1 text-text-muted">{locale === "pt" ? chapter.summaryPt : chapter.summaryEn}</p>
      <SpoilerGate chapter={chapter.number}>
        <h2 className="mt-8 font-hud text-xl text-neon-cyan">{t("openMap")}</h2>
        <div className="mt-3"><ChapterMap campaign={campaign} chapterId={chapter.id} /></div>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {missions.map((m) => <MissionCard key={m.id} mission={m} />)}
        </div>
      </SpoilerGate>
    </PageTransition>
  );
}
