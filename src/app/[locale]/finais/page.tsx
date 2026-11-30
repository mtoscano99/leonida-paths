import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { getCampaign } from "@/lib/data/content";
import PageTransition from "@/components/PageTransition";
import ConfidenceBadge from "@/components/ConfidenceBadge";
import SpoilerGate from "@/components/SpoilerGate";

export const revalidate = 3600;

export default async function EndingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("endings");
  const campaign = await getCampaign();
  const pt = locale === "pt";
  return (
    <PageTransition>
      <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
      <p className="mt-1 text-text-muted">{t("subtitle")}</p>
      <SpoilerGate chapter={5}>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {campaign.endings.sort((a, b) => b.priority - a.priority).map((e) => (
            <Link key={e.id} href={`/final/${e.slug}`} className="postcard-border rounded-xl p-5 transition-transform hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-script text-xl text-neon-pink neon-text-pink">{pt ? e.titlePt : e.titleEn}</h2>
                {e.isCanon ? <span className="rounded-full border border-sunset-yellow px-2 py-0.5 text-[10px] font-hud uppercase text-sunset-yellow">{t("canon")}</span> : null}
              </div>
              <p className="mt-2 text-sm text-text-muted">{pt ? e.descriptionPt : e.descriptionEn}</p>
              <div className="mt-3"><ConfidenceBadge level={e.confidence} /></div>
            </Link>
          ))}
        </div>
      </SpoilerGate>
    </PageTransition>
  );
}
