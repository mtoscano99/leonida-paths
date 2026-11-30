import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { getCampaign } from "@/lib/data/content";
import PageTransition from "@/components/PageTransition";

export default async function ChaptersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("chapters");
  const tc = await getTranslations("common");
  const campaign = await getCampaign();
  const pt = locale === "pt";
  return (
    <PageTransition>
      <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
      <p className="mt-1 text-text-muted">{t("subtitle")}</p>
      <div className="mt-6 space-y-4">
        {campaign.chapters.map((ch) => {
          const count = campaign.missions.filter((m) => m.chapterId === ch.id).length;
          return (
            <Link key={ch.id} href={`/capitulo/${ch.slug}`} className="postcard-border flex items-center gap-4 rounded-xl p-5 transition-transform hover:-translate-y-0.5">
              <span className="font-hud text-5xl text-sunset-orange">{ch.number}</span>
              <div className="flex-1">
                <h2 className="font-title text-xl">{pt ? ch.titlePt : ch.titleEn}</h2>
                <p className="text-sm text-text-muted">{pt ? ch.summaryPt : ch.summaryEn}</p>
              </div>
              <span className="font-hud text-lg text-neon-cyan">{count} {tc("mission").toLowerCase()}s</span>
            </Link>
          );
        })}
      </div>
    </PageTransition>
  );
}
