"use client";
import { useLocale, useTranslations } from "next-intl";
import type { ChoiceOption, Decision, Mission } from "@/lib/data/types";
import WantedStars from "./WantedStars";
import ConfidenceBadge from "./ConfidenceBadge";
import { useSimulator } from "@/lib/store/simulator";

export default function MissionDecision({ decision, options, missions }: { decision: Decision; options: ChoiceOption[]; missions: Mission[] }) {
  const locale = useLocale();
  const t = useTranslations("mission");
  const pt = locale === "pt";
  const picks = useSimulator((s) => s.picks);
  const setPick = useSimulator((s) => s.setPick);
  return (
    <section className="rounded-xl border border-surface-2 bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-title text-lg text-neon-cyan">{pt ? decision.promptPt : decision.promptEn}</h3>
        <WantedStars impact={decision.impact} label={t("impact")} />
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {options.map((o) => {
          const picked = picks[decision.id] === o.id;
          return (
            <button
              key={o.id}
              onClick={() => setPick(decision.id, o.id)}
              aria-pressed={picked}
              className={`rounded-xl border p-4 text-left transition-colors ${picked ? "border-palm-green bg-palm-green/10" : "border-surface-2 bg-surface-2/40 hover:border-neon-pink"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`font-medium ${picked ? "text-palm-green" : "text-text"}`}>{pt ? o.labelPt : o.labelEn}</p>
                <ConfidenceBadge level={o.confidence} />
              </div>
              {o.consequencePt || o.consequenceEn ? (
                <p className="mt-2 text-sm text-text-muted"><span className="text-sunset-orange">{t("consequence")}:</span> {pt ? o.consequencePt : o.consequenceEn}</p>
              ) : null}
              {o.longTermPt || o.longTermEn ? (
                <p className="mt-1 text-sm text-text-muted"><span className="text-sunset-yellow">{t("longTerm")}:</span> {pt ? o.longTermPt : o.longTermEn}</p>
              ) : null}
              {o.unlocks.length > 0 ? (
                <ul className="mt-2 space-y-1 text-xs text-neon-cyan">
                  {o.unlocks.map((u, i) => {
                    const target = missions.find((m) => m.id === u.missionId);
                    const key = u.effect === "unlocks" ? "unlocks" : u.effect === "locks" ? "locks" : "alters";
                    return <li key={i}>→ {t(key)}: {target ? (pt ? target.titlePt : target.titleEn) : ""}{u.notePt || u.noteEn ? ` — ${pt ? u.notePt : u.noteEn}` : ""}</li>;
                  })}
                </ul>
              ) : null}
              {o.effects.length > 0 ? (
                <p className="mt-2 text-[11px] uppercase tracking-wider text-text-muted">
                  {t("effects")}: {o.effects.map((e) => `${e.flagKey} ${e.delta > 0 ? "+" : ""}${e.delta}`).join(", ")}
                </p>
              ) : null}
              {o.sources?.length ? (
                <p className="mt-2 text-[11px] text-text-muted">
                  {pt ? "Fonte" : "Source"}: {o.sources.map((s, i) => (
                    <a key={i} href={s} target="_blank" rel="noopener noreferrer" className="text-neon-cyan hover:underline">{new URL(s).hostname}</a>
                  )).reduce((acc, el, i) => i === 0 ? [el] : [...acc, ", ", el], [] as React.ReactNode[])}
                </p>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
