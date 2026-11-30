import { setRequestLocale, getTranslations } from "next-intl/server";
import { getCampaign } from "@/lib/data/content";
import PageTransition from "@/components/PageTransition";
import MapClient from "@/components/MapClient";

export default async function MapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const campaign = await getCampaign();
  const t = await getTranslations("mapPage");
  return (
    <PageTransition>
      <header className="mb-4">
        <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
        <p className="mt-1 max-w-2xl text-sm text-text-muted">{t("subtitle")}</p>
        <ol className="mt-3 grid gap-2 text-xs text-text-muted md:grid-cols-3">
          <li className="rounded-lg border border-surface-2 bg-surface px-3 py-2"><span className="font-hud text-neon-cyan">1.</span> {t("step1")}</li>
          <li className="rounded-lg border border-surface-2 bg-surface px-3 py-2"><span className="font-hud text-neon-cyan">2.</span> {t("step2")}</li>
          <li className="rounded-lg border border-surface-2 bg-surface px-3 py-2"><span className="font-hud text-neon-cyan">3.</span> {t("step3")}</li>
        </ol>
      </header>
      <MapClient campaign={campaign} />
    </PageTransition>
  );
}
