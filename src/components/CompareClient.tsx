"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Campaign, CondOp, Ending } from "@/lib/data/types";
import { applyPicks } from "@/lib/engine/endings";
import { useSimulator } from "@/lib/store/simulator";
import { Check, X } from "lucide-react";

function cmp(a: number, op: CondOp, b: number) {
  switch (op) {
    case ">=": return a >= b;
    case "<=": return a <= b;
    case "=": return a === b;
    case ">": return a > b;
    case "<": return a < b;
  }
}

export default function CompareClient({ campaign }: { campaign: Campaign }) {
  const locale = useLocale();
  const pt = locale === "pt";
  const t = useTranslations("compare");
  const picks = useSimulator((s) => s.picks);
  const flags = useMemo(() => applyPicks(campaign, picks), [campaign, picks]);
  const [a, setA] = useState(campaign.endings[0]?.id ?? "");
  const [b, setB] = useState(campaign.endings[campaign.endings.length - 1]?.id ?? "");
  const hasPicks = Object.keys(picks).length > 0;

  const col = (ending: Ending | undefined, label: string, set: (v: string) => void, value: string) => (
    <div className="flex-1 rounded-xl border border-surface-2 bg-surface p-4">
      <label className="font-hud text-xs uppercase tracking-widest text-text-muted">{label}</label>
      <select
        value={value}
        onChange={(e) => set(e.target.value)}
        className="mt-1 min-h-11 w-full rounded-lg border border-surface-2 bg-surface-2 px-2 text-sm text-text"
      >
        {campaign.endings.map((e) => (
          <option key={e.id} value={e.id}>{pt ? e.titlePt : e.titleEn}</option>
        ))}
      </select>
      {ending ? (
        <>
          <p className="mt-3 font-script text-xl text-neon-pink">{pt ? ending.titlePt : ending.titleEn}</p>
          <p className="mt-1 text-sm text-text-muted">{pt ? ending.descriptionPt : ending.descriptionEn}</p>
          <ul className="mt-3 space-y-1.5">
            {ending.conditions.map((c, i) => {
              const flag = campaign.flags.find((f) => f.key === c.flagKey);
              const current = flags[c.flagKey] ?? 0;
              const met = cmp(current, c.op, c.value);
              return (
                <li key={i} className={`rounded-lg border px-3 py-2 text-sm ${hasPicks ? (met ? "border-palm-green/60 text-palm-green" : "border-danger/60 text-danger") : "border-surface-2 text-text-muted"}`}>
                  <span>{flag ? (pt ? flag.labelPt : flag.labelEn) : c.flagKey} {c.op} {c.value}</span>
                  {hasPicks ? <span className="float-right font-hud">{met ? <span className="inline-flex items-center gap-1"><Check size={14} />{t("youMeet")}</span> : <span className="inline-flex items-center gap-1"><X size={14} />{t("youMiss")} ({current})</span>}</span> : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </div>
  );

  return (
    <div>
      <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
      <p className="mt-1 max-w-xl text-sm text-text-muted">{t("subtitle")}</p>
      {!hasPicks ? <p className="mt-3 rounded-lg border border-sunset-yellow/50 bg-surface p-3 text-sm text-sunset-yellow">{t("noPicks")}</p> : null}
      <div className="mt-6 flex flex-col gap-4 md:flex-row">
        {col(campaign.endings.find((e) => e.id === a), t("endingA"), setA, a)}
        {col(campaign.endings.find((e) => e.id === b), t("endingB"), setB, b)}
      </div>
    </div>
  );
}
