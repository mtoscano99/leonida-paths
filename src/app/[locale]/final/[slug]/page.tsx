import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/routing";
import { getCampaign } from "@/lib/data/content";
import PageTransition from "@/components/PageTransition";
import SpoilerGate from "@/components/SpoilerGate";
import ConfidenceBadge from "@/components/ConfidenceBadge";

export const revalidate = 3600;

export default async function EndingPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("endings");
  const campaign = await getCampaign();
  const ending = campaign.endings.find((e) => e.slug === slug);
  if (!ending) notFound();
  const pt = locale === "pt";
  return (
    <PageTransition>
      <SpoilerGate chapter={5}>
        <h1 className="font-script text-4xl text-neon-pink neon-text-pink">{pt ? ending.titlePt : ending.titleEn}</h1>
        <div className="mt-2 flex gap-2">
          {ending.isCanon ? <span className="rounded-full border border-sunset-yellow px-2 py-0.5 text-[10px] font-hud uppercase text-sunset-yellow">{t("canon")}</span> : null}
          <ConfidenceBadge level={ending.confidence} />
        </div>
        <p className="mt-4 max-w-2xl text-text-muted">{pt ? ending.descriptionPt : ending.descriptionEn}</p>
        <h2 className="mt-8 font-hud text-xl text-neon-cyan">{t("conditions")}</h2>
        <ul className="mt-3 space-y-2">
          {ending.conditions.map((c, i) => {
            const flag = campaign.flags.find((f) => f.key === c.flagKey);
            return (
              <li key={i} className="rounded-lg border border-surface-2 bg-surface px-4 py-2 text-sm">
                <span className="text-sunset-yellow">{flag ? (pt ? flag.labelPt : flag.labelEn) : c.flagKey}</span>
                <span className="mx-2 text-neon-cyan">{c.op}</span>
                <span className="font-hud text-lg">{c.value}</span>
              </li>
            );
          })}
        </ul>
        {ending.sources?.length ? (
          <p className="mt-6 text-sm text-text-muted">
            {pt ? "Fontes" : "Sources"}:{" "}
            {ending.sources.map((s, i) => (
              <a key={i} href={s} target="_blank" rel="noopener noreferrer" className="mr-3 text-neon-cyan hover:underline">{new URL(s).hostname}</a>
            ))}
          </p>
        ) : null}
        <Link href="/simulador" className="btn-neon mt-8 inline-block min-h-11 rounded-xl px-6 py-3 text-neon-pink">{pt ? "Testar no simulador" : "Try it in the simulator"}</Link>
      </SpoilerGate>
    </PageTransition>
  );
}
