"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Campaign } from "@/lib/data/types";
import { campaignProgress, missionLocks, predictEnding } from "@/lib/engine/endings";
import { useSimulator } from "@/lib/store/simulator";
import { useSpoilers } from "@/lib/store/spoilers";
import PhoneFrame from "./PhoneFrame";
import WantedStars from "./WantedStars";
import AchievementToast from "./AchievementToast";
import CharacterBadge from "./CharacterBadge";
import { Check } from "lucide-react";

export default function SimulatorClient({ campaign }: { campaign: Campaign }) {
  const locale = useLocale();
  const pt = locale === "pt";
  const t = useTranslations("simulator");
  const picks = useSimulator((s) => s.picks);
  const setPick = useSimulator((s) => s.setPick);
  const reset = useSimulator((s) => s.reset);
  const spoilerChapter = useSpoilers((s) => s.chapter);
  const setSpoilerChapter = useSpoilers((s) => s.setChapter);

  const { flags, result, exact } = useMemo(() => predictEnding(campaign, picks), [campaign, picks]);
  const locks = useMemo(() => missionLocks(campaign, picks), [campaign, picks]);
  const progress = campaignProgress(campaign, picks);
  const done = campaign.decisions.filter((d) => picks[d.id]).length;

  const [toast, setToast] = useState(false);
  const prevEnding = useRef<string | null>(null);
  useEffect(() => {
    if (exact && result.ending.id !== prevEnding.current) {
      if (prevEnding.current !== null) {
        setToast(true);
        const timer = setTimeout(() => setToast(false), 1800);
        return () => clearTimeout(timer);
      }
      prevEnding.current = result.ending.id;
    }
  }, [exact, result.ending.id]);

  const missionsByChapter = campaign.chapters.map((ch) => ({
    chapter: ch,
    missions: campaign.missions.filter((m) => m.chapterId === ch.id).sort((a, b) => a.orderIndex - b.orderIndex)
  }));

  return (
    <div>
      <AchievementToast show={toast} text={pt ? result.ending.titlePt : result.ending.titleEn} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
          <p className="mt-1 max-w-xl text-sm text-text-muted">{t("subtitle")}</p>
        </div>
        <button onClick={reset} className="min-h-11 rounded-lg border border-danger px-4 py-2 text-sm text-danger hover:bg-danger/10">{t("reset")}</button>
      </div>
      <p className="mt-2 font-hud text-lg text-sunset-yellow">{t("progress", { done, total: campaign.decisions.length })} · {progress}%</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          {missionsByChapter.map(({ chapter, missions }) => {
            const visible = chapter.number <= spoilerChapter;
            const withDecisions = missions.filter((m) => campaign.decisions.some((d) => d.missionId === m.id));
            if (!withDecisions.length) return null;
            return (
              <section key={chapter.id}>
                <button
                  onClick={() => !visible && setSpoilerChapter(chapter.number)}
                  className="flex w-full items-center justify-between rounded-lg border border-surface-2 bg-surface px-4 py-3 text-left"
                >
                  <span className="font-title text-lg">{pt ? chapter.titlePt : chapter.titleEn}</span>
                  {!visible ? <span className="text-xs text-sunset-orange">{t("spoilerWarn", { n: chapter.number })} — {t("showAnyway")}</span> : null}
                </button>
                {visible ? (
                  <div className="mt-3 space-y-4">
                    {withDecisions.map((m) => {
                      const lock = locks[m.id];
                      return (
                        <div key={m.id} className="rounded-xl border border-surface-2 bg-surface p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-title text-base">{pt ? m.titlePt : m.titleEn}</h3>
                            <CharacterBadge character={m.character} />
                            {lock === "locks" ? <span className="text-xs text-danger">{t("lockedMission")}</span> : null}
                            {lock === "unlocks" ? <span className="text-xs text-palm-green">{t("unlockedMission")}</span> : null}
                          </div>
                          {campaign.decisions.filter((d) => d.missionId === m.id).map((d) => (
                            <div key={d.id} className="mt-3">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-text">{pt ? d.promptPt : d.promptEn}</p>
                                <WantedStars impact={d.impact} />
                              </div>
                              <div className="mt-2 flex flex-col gap-2">
                                {campaign.options.filter((o) => o.decisionId === d.id).map((o) => {
                                  const picked = picks[d.id] === o.id;
                                  return (
                                    <button
                                      key={o.id}
                                      onClick={() => setPick(d.id, o.id)}
                                      aria-pressed={picked}
                                      className={`min-h-11 rounded-lg border px-3 py-2 text-left text-sm transition-all ${picked ? "border-palm-green bg-palm-green/10 text-palm-green shadow-[0_0_12px_rgba(46,229,157,.35)]" : "border-surface-2 text-text-muted hover:border-neon-pink hover:text-text"}`}
                                    >
                                      {picked ? <Check size={14} className="mr-1 inline text-palm-green" aria-hidden /> : null}{pt ? o.labelPt : o.labelEn}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <PhoneFrame>
            <div className="rounded-xl bg-surface-2 p-3">
              <p className="font-hud text-xs uppercase tracking-widest text-text-muted">{t("yourEnding")}</p>
              <p className={`mt-2 font-script text-2xl leading-snug ${exact ? "text-palm-green" : "text-sunset-yellow"}`}>
                {done === 0 ? "???" : pt ? result.ending.titlePt : result.ending.titleEn}
              </p>
              {done > 0 && !exact ? <p className="mt-2 text-xs text-text-muted">{t("nearMiss")} ({result.satisfied}/{result.total})</p> : null}
              {done > 0 && exact ? (
                <p className="mt-2 text-xs text-text-muted">{pt ? result.ending.descriptionPt : result.ending.descriptionEn}</p>
              ) : null}
            </div>
            <div className="mt-3 rounded-xl bg-surface-2 p-3">
              <p className="font-hud text-xs uppercase tracking-widest text-text-muted">{t("flagState")}</p>
              <ul className="mt-2 space-y-1.5">
                {campaign.flags.filter((f) => f.kind === "score").map((f) => (
                  <li key={f.key}>
                    <div className="flex justify-between text-xs text-text-muted">
                      <span>{pt ? f.labelPt : f.labelEn}</span>
                      <span className="font-hud text-sunset-yellow">{flags[f.key]}</span>
                    </div>
                    <div className="mt-0.5 h-1.5 rounded bg-bg">
                      <div
                        className="h-full rounded gradient-sunset transition-all"
                        style={{ width: `${Math.abs(((flags[f.key] ?? 0) - f.min) / (f.max - f.min)) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 text-center text-[11px] text-text-muted">{t("saveHint")}</p>
          </PhoneFrame>
        </div>
      </div>
    </div>
  );
}
