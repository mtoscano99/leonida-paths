"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import type { Campaign } from "@/lib/data/types";

function norm(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function SearchClient({ campaign }: { campaign: Campaign }) {
  const locale = useLocale();
  const pt = locale === "pt";
  const t = useTranslations("searchPage");
  const tc = useTranslations("common");
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const nq = norm(q.trim());
    if (nq.length < 2) return null;
    const missions = campaign.missions.filter((m) => norm(`${m.titlePt} ${m.titleEn} ${m.summaryPt ?? ""} ${m.summaryEn ?? ""}`).includes(nq));
    const endings = campaign.endings.filter((e) => norm(`${e.titlePt} ${e.titleEn} ${e.descriptionPt ?? ""}`).includes(nq));
    const chapters = campaign.chapters.filter((c) => norm(`${c.titlePt} ${c.titleEn}`).includes(nq));
    return { missions, endings, chapters, count: missions.length + endings.length + chapters.length };
  }, [q, campaign]);

  return (
    <div>
      <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={tc("searchPlaceholder")}
        aria-label={tc("search")}
        autoFocus
        className="mt-4 min-h-11 w-full rounded-xl border border-surface-2 bg-surface px-4 text-text placeholder:text-text-muted focus:border-neon-cyan"
      />
      {results ? (
        <div className="mt-4">
          <p className="text-sm text-text-muted">{t("results", { count: results.count })}</p>
          {results.count === 0 ? <p className="mt-4 text-text-muted">{t("none")}</p> : null}
          {results.chapters.length ? (
            <section className="mt-4">
              <h2 className="font-hud text-lg text-neon-cyan">{t("chapters")}</h2>
              {results.chapters.map((c) => (
                <Link key={c.id} href={`/capitulo/${c.slug}`} className="mt-2 block rounded-lg border border-surface-2 bg-surface p-3 hover:border-neon-cyan">
                  {pt ? c.titlePt : c.titleEn}
                </Link>
              ))}
            </section>
          ) : null}
          {results.missions.length ? (
            <section className="mt-4">
              <h2 className="font-hud text-lg text-neon-cyan">{t("missions")}</h2>
              {results.missions.map((m) => (
                <Link key={m.id} href={`/missao/${m.slug}`} className="mt-2 block rounded-lg border border-surface-2 bg-surface p-3 hover:border-neon-cyan">
                  <span className="font-medium">{pt ? m.titlePt : m.titleEn}</span>
                  <span className="ml-2 text-sm text-text-muted">{tc("chapter", { n: m.chapterId })}</span>
                </Link>
              ))}
            </section>
          ) : null}
          {results.endings.length ? (
            <section className="mt-4">
              <h2 className="font-hud text-lg text-neon-cyan">{t("endings")}</h2>
              {results.endings.map((e) => (
                <Link key={e.id} href={`/final/${e.slug}`} className="mt-2 block rounded-lg border border-surface-2 bg-surface p-3 hover:border-neon-cyan">
                  <span className="font-script text-neon-pink">{pt ? e.titlePt : e.titleEn}</span>
                </Link>
              ))}
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
