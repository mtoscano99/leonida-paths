import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import type { Mission } from "@/lib/data/types";
import CharacterBadge from "./CharacterBadge";
import ConfidenceBadge from "./ConfidenceBadge";

export default function MissionCard({ mission }: { mission: Mission }) {
  const locale = useLocale();
  const t = useTranslations("common");
  const title = locale === "pt" ? mission.titlePt : mission.titleEn;
  const summary = locale === "pt" ? mission.summaryPt : mission.summaryEn;
  return (
    <Link
      href={`/missao/${mission.slug}`}
      className="postcard-border block rounded-xl p-4 transition-transform hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-title text-lg text-text">{title}</h3>
        <CharacterBadge character={mission.character} />
      </div>
      {summary ? <p className="mt-1 text-sm text-text-muted">{summary}</p> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-text-muted">
        {mission.location ? <span>📍 {mission.location}</span> : null}
        {mission.isOptional ? <span className="rounded bg-surface-2 px-1.5 py-0.5">{t("optional")}</span> : null}
        <ConfidenceBadge level={mission.confidence} />
      </div>
    </Link>
  );
}
