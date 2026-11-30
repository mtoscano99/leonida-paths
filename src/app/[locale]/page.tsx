import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { getCampaign } from "@/lib/data/content";
import AdSlot from "@/components/AdSlot";
import SpoilerSettings from "@/components/SpoilerSettings";
import PageTransition from "@/components/PageTransition";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const campaign = await getCampaign();
  return (
    <PageTransition>
      <section className="scanlines relative overflow-hidden rounded-2xl border border-surface-2 px-6 py-16 text-center md:py-24">
        <h1 className="font-title gradient-sunset-text text-4xl leading-tight md:text-6xl">{t("heroTitle")}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-text-muted">{t("heroSubtitle")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/simulador" className="btn-neon min-h-11 rounded-xl px-6 py-3 font-hud text-lg tracking-wider text-neon-pink">{t("ctaSimulator")}</Link>
          <Link href="/mapa" className="btn-neon-cyan min-h-11 rounded-xl px-6 py-3 font-hud text-lg tracking-wider text-neon-cyan">{t("ctaMap")}</Link>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-3 gap-3 text-center">
        {[
          [campaign.missions.length, t("statsMissions")],
          [campaign.decisions.length, t("statsDecisions")],
          [campaign.endings.length, t("statsEndings")]
        ].map(([n, label]) => (
          <div key={String(label)} className="rounded-xl border border-surface-2 bg-surface p-4">
            <p className="font-hud text-4xl text-sunset-yellow">{n}</p>
            <p className="mt-1 text-xs uppercase tracking-wider text-text-muted">{label}</p>
          </div>
        ))}
      </section>

      <AdSlot id="home-top" />

      <section className="mt-10">
        <h2 className="font-title text-2xl text-text">{t("howTitle")}</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            [t("how1Title"), t("how1Body")],
            [t("how2Title"), t("how2Body")],
            [t("how3Title"), t("how3Body")]
          ].map(([title, body], i) => (
            <div key={i} className="postcard-border rounded-xl p-5">
              <p className="font-hud text-xl text-neon-cyan">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 font-title text-lg">{title}</h3>
              <p className="mt-2 text-sm text-text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-xl border border-surface-2 bg-surface p-6 text-center">
        <h2 className="font-title text-2xl">{t("communityTitle")}</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-text-muted">{t("communityBody")}</p>
        <Link href="/comunidade" className="btn-neon mt-4 inline-block min-h-11 rounded-xl px-6 py-3 text-neon-pink">{t("ctaCommunity")}</Link>
      </section>

      <div className="mt-10"><SpoilerSettings /></div>
    </PageTransition>
  );
}
