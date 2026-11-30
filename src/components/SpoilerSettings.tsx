"use client";
import { useTranslations } from "next-intl";
import { useSpoilers } from "@/lib/store/spoilers";

export default function SpoilerSettings() {
  const t = useTranslations("spoilers");
  const chapter = useSpoilers((s) => s.chapter);
  const setChapter = useSpoilers((s) => s.setChapter);
  return (
    <section aria-labelledby="spoiler-title" className="rounded-xl border border-surface-2 bg-surface p-4">
      <h2 id="spoiler-title" className="font-hud text-xl text-sunset-yellow">{t("title")}</h2>
      <p className="mt-1 text-sm text-text-muted">{t("body")}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={t("title")}>
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={chapter === n}
            onClick={() => setChapter(n)}
            className={`min-h-11 rounded-lg border px-3 py-2 text-sm ${chapter === n ? "border-neon-pink text-neon-pink neon-text-pink" : "border-surface-2 text-text-muted hover:text-text"}`}
          >
            {n === 0 ? "0" : t("chapterN", { n })}
          </button>
        ))}
      </div>
    </section>
  );
}
