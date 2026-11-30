import { useTranslations } from "next-intl";

export default function AdSlot({ id }: { id: string }) {
  const t = useTranslations("common");
  return (
    <div data-ad-slot={id} className="my-6 flex min-h-24 items-center justify-center rounded-xl border border-dashed border-surface-2 text-xs uppercase tracking-widest text-text-muted">
      {t("adSlot")}
    </div>
  );
}
