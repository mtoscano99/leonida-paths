"use client";
import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useSpoilers } from "@/lib/store/spoilers";

export default function SpoilerGate({ chapter, children }: { chapter: number; children: ReactNode }) {
  const t = useTranslations("spoilers");
  const allowed = useSpoilers((s) => s.chapter);
  const [revealed, setRevealed] = useState(false);
  if (chapter <= allowed || revealed) return <>{children}</>;
  return (
    <div className="rounded-xl border border-sunset-orange/50 bg-surface p-4 text-center">
      <p className="font-hud text-sunset-orange">{t("hidden")}</p>
      <p className="mt-1 text-sm text-text-muted">{t("hiddenBody", { n: chapter, cur: allowed })}</p>
      <button onClick={() => setRevealed(true)} className="btn-neon-cyan mt-3 min-h-11 rounded-lg px-4 py-2 text-sm text-neon-cyan">
        {t("reveal")}
      </button>
    </div>
  );
}
