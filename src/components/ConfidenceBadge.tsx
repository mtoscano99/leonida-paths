import { useTranslations } from "next-intl";
import type { Confidence } from "@/lib/data/types";

const styles: Record<Confidence, string> = {
  confirmed: "border-palm-green text-palm-green",
  community: "border-sunset-yellow text-sunset-yellow",
  unverified: "border-text-muted text-text-muted"
};

export default function ConfidenceBadge({ level }: { level: Confidence }) {
  const t = useTranslations("common");
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-hud uppercase tracking-wider ${styles[level]}`}>
      {t(level)}
    </span>
  );
}
